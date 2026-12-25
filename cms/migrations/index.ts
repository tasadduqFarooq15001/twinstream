import * as migration_20261225_113118_initial from './20261225_113118_initial';

export const migrations = [
  {
    up: migration_20261225_113118_initial.up,
    down: migration_20261225_113118_initial.down,
    name: '20261225_113118_initial'
  },
];
