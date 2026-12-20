// @vitest-environment node
// Runs the real get-node.sh against a fake, local nodejs.org mirror (file://), so it's offline and fast.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { chmodSync, existsSync, mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';

const script = join(import.meta.dirname, 'get-node.sh');
const os = process.platform === 'darwin' ? 'darwin' : 'linux';
const arch = process.arch === 'arm64' ? 'arm64' : 'x64';
const version = 'v24.99.0';
const name = `node-${version}-${os}-${arch}`;

/** A fake Node 24 build: bin/node answers `-v` and the script's version check. */
function makeMirror(root: string, { tamper = false } = {}) {
  const build = join(root, 'build', name, 'bin');
  mkdirSync(build, { recursive: true });
  writeFileSync(join(build, 'node'), `#!/bin/sh\n[ "$1" = -v ] && echo ${version} || echo 24\n`);
  chmodSync(join(build, 'node'), 0o755);
  const mirror = join(root, 'mirror');
  mkdirSync(join(mirror, version), { recursive: true });
  mkdirSync(join(mirror, 'latest-v24.x'), { recursive: true });
  const archive = join(mirror, version, `${name}.tar.gz`);
  spawnSync('tar', ['-czf', archive, '-C', join(root, 'build'), name]);
  const hash = createHash('sha256')
    .update(spawnSync('cat', [archive]).stdout)
    .digest('hex');
  writeFileSync(
    join(mirror, 'latest-v24.x', 'SHASUMS256.txt'),
    `${tamper ? 'f'.repeat(64) : hash}  ${name}.tar.gz\n`,
  );
  return `file://${mirror}`;
}

let root: string;
let home: string;
beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'get-node-'));
  home = join(root, 'home');
  mkdirSync(home);
});

/** PATH without any Node, unless a folder is given. */
const run = (mirror: string, nodeDir?: string) =>
  spawnSync('sh', [script], {
    encoding: 'utf8',
    env: {
      HOME: home,
      PATH: [nodeDir, '/usr/bin', '/bin'].filter(Boolean).join(':'),
      SINGLE_NODE_MIRROR: mirror,
    },
  });

const lastLine = (out: string) => out.trim().split('\n').at(-1);

describe.skipIf(process.platform === 'win32')('get-node.sh', () => {
  it('installs a verified Node 24 into ~/.single/node when there is none', () => {
    const result = run(makeMirror(root));
    expect(result.status).toBe(0);
    expect(lastLine(result.stdout)).toBe(`NODE_BIN=${home}/.single/node/bin`);
    expect(
      spawnSync(join(home, '.single/node/bin/node'), ['-v'], { encoding: 'utf8' }).stdout.trim(),
    ).toBe(version);
  });

  it('refuses a download whose checksum does not match, installing nothing', () => {
    const result = run(makeMirror(root, { tamper: true }));
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('Checksum mismatch');
    expect(existsSync(join(home, '.single'))).toBe(false);
  });

  it('reuses an installed portable Node without downloading again', () => {
    run(makeMirror(root));
    const result = run('file:///nonexistent');
    expect(result.status).toBe(0);
    expect(result.stdout).toContain('already installed');
  });

  it('uses the system Node when it is 24 or newer', () => {
    const nodeDir = dirname(process.execPath); // the Node running these tests (24, per .nvmrc)
    const result = run('file:///nonexistent', nodeDir);
    expect(result.status).toBe(0);
    expect(lastLine(result.stdout)).toBe(`NODE_BIN=${nodeDir}`);
  });

  it('treats a node that prints no version as too old, without shell errors', () => {
    const fake = join(root, 'broken');
    mkdirSync(fake);
    writeFileSync(join(fake, 'node'), '#!/bin/sh\nexit 0\n');
    chmodSync(join(fake, 'node'), 0o755);
    const result = run(makeMirror(root), fake);
    expect(result.status).toBe(0);
    expect(result.stderr).toBe('');
    expect(lastLine(result.stdout)).toBe(`NODE_BIN=${home}/.single/node/bin`);
  });

  it('explains what to do when the download fails', () => {
    const result = run('file:///nonexistent');
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('HTTPS_PROXY');
  });
});
