import * as migration_20261225_113118_initial from './20261225_113118_initial';
import * as migration_20261225_124326_blob_storage from './20261225_124326_blob_storage';
import * as migration_20261228_050433_project_details from './20261228_050433_project_details';
import * as migration_20261228_060645_project_teaser from './20261228_060645_project_teaser';
import * as migration_20261228_065257_seo_fields from './20261228_065257_seo_fields';

export const migrations = [
  {
    up: migration_20261225_113118_initial.up,
    down: migration_20261225_113118_initial.down,
    name: '20261225_113118_initial',
  },
  {
    up: migration_20261225_124326_blob_storage.up,
    down: migration_20261225_124326_blob_storage.down,
    name: '20261225_124326_blob_storage',
  },
  {
    up: migration_20261228_050433_project_details.up,
    down: migration_20261228_050433_project_details.down,
    name: '20261228_050433_project_details',
  },
  {
    up: migration_20261228_060645_project_teaser.up,
    down: migration_20261228_060645_project_teaser.down,
    name: '20261228_060645_project_teaser',
  },
  {
    up: migration_20261228_065257_seo_fields.up,
    down: migration_20261228_065257_seo_fields.down,
    name: '20261228_065257_seo_fields'
  },
];
