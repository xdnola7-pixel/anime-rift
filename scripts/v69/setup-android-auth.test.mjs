import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { configureAndroidAuth } from './setup-android-auth.mjs';

test('sets up native Google auth in Capacitor Gradle exactly once', () => {
  const root = mkdtempSync(path.join(tmpdir(), 'rift-google-'));
  try {
    const app = path.join(root, 'android-app');
    const generated = path.join(app, 'android');
    mkdirSync(path.join(generated, 'app'), { recursive: true });
    writeFileSync(path.join(app, 'capacitor.config.json'), JSON.stringify({ appId: 'com.animerift.v69' }));
    writeFileSync(path.join(app, 'google-services.json'), JSON.stringify({
      project_info: { project_id: 'rift-test' },
      client: [{ client_info: { android_client_info: { package_name: 'com.animerift.v69' } } }],
    }));
    writeFileSync(path.join(generated, 'build.gradle'), "buildscript { repositories {} dependencies { classpath 'com.android.tools.build:gradle:8.0.0' } }");
    writeFileSync(path.join(generated, 'app', 'build.gradle'), "apply plugin: 'com.android.application'\n");
    writeFileSync(path.join(generated, 'variables.gradle'), 'ext { compileSdkVersion = 36 }\n');

    assert.equal(configureAndroidAuth(root).projectId, 'rift-test');
    const first = [
      readFileSync(path.join(generated, 'build.gradle'), 'utf8'),
      readFileSync(path.join(generated, 'app', 'build.gradle'), 'utf8'),
      readFileSync(path.join(generated, 'variables.gradle'), 'utf8'),
    ];
    assert.match(first[0], /com\.google\.gms:google-services:4\.4\.4/);
    assert.match(first[1], /apply plugin: 'com\.google\.gms\.google-services'/);
    assert.match(first[1], /ANIME_RIFT_FIXED_DEBUG_SIGNING/);
    assert.match(first[1], /storeFile file\(System\.getenv\('HOME'\)/);
    assert.match(first[1], /signingConfig signingConfigs\.debug/);
    assert.match(first[2], /rgcfaIncludeGoogle = true/);
    configureAndroidAuth(root);
    assert.deepEqual(first, [
      readFileSync(path.join(generated, 'build.gradle'), 'utf8'),
      readFileSync(path.join(generated, 'app', 'build.gradle'), 'utf8'),
      readFileSync(path.join(generated, 'variables.gradle'), 'utf8'),
    ]);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('rejects a Firebase config for a different Android package', () => {
  const root = mkdtempSync(path.join(tmpdir(), 'rift-google-'));
  try {
    const app = path.join(root, 'android-app');
    mkdirSync(app, { recursive: true });
    writeFileSync(path.join(app, 'capacitor.config.json'), JSON.stringify({ appId: 'com.animerift.v69' }));
    writeFileSync(path.join(app, 'google-services.json'), JSON.stringify({ client: [] }));
    assert.throws(() => configureAndroidAuth(root), /no corresponde/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
