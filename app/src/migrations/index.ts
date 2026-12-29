import * as migration_20261229_095055_initial from './20261229_095055_initial';

export const migrations = [
  {
    up: migration_20261229_095055_initial.up,
    down: migration_20261229_095055_initial.down,
    name: '20261229_095055_initial'
  },
];
