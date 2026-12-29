import * as migration_20261229_085042_initial from './20261229_085042_initial';

export const migrations = [
  {
    up: migration_20261229_085042_initial.up,
    down: migration_20261229_085042_initial.down,
    name: '20261229_085042_initial'
  },
];
