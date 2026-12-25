import * as migration_20261225_113118_initial from './20261225_113118_initial';
import * as migration_20261225_124326_blob_storage from './20261225_124326_blob_storage';

export const migrations = [
  {
    up: migration_20261225_113118_initial.up,
    down: migration_20261225_113118_initial.down,
    name: '20261225_113118_initial',
  },
  {
    up: migration_20261225_124326_blob_storage.up,
    down: migration_20261225_124326_blob_storage.down,
    name: '20261225_124326_blob_storage'
  },
];
