import * as migration_20261229_095055_initial from './20261229_095055_initial';
import * as migration_20261229_104810_price_i_iskustva from './20261229_104810_price_i_iskustva';
import * as migration_20261229_115005_stranice_usluga from './20261229_115005_stranice_usluga';
import * as migration_20270102_104821_skice from './20270102_104821_skice';
import * as migration_20270102_190741_brisanje_i_skice_izbora from './20270102_190741_brisanje_i_skice_izbora';
import * as migration_20270102_195004_fotografija_usluge from './20270102_195004_fotografija_usluge';

export const migrations = [
  {
    up: migration_20261229_095055_initial.up,
    down: migration_20261229_095055_initial.down,
    name: '20261229_095055_initial',
  },
  {
    up: migration_20261229_104810_price_i_iskustva.up,
    down: migration_20261229_104810_price_i_iskustva.down,
    name: '20261229_104810_price_i_iskustva',
  },
  {
    up: migration_20261229_115005_stranice_usluga.up,
    down: migration_20261229_115005_stranice_usluga.down,
    name: '20261229_115005_stranice_usluga',
  },
  {
    up: migration_20270102_104821_skice.up,
    down: migration_20270102_104821_skice.down,
    name: '20270102_104821_skice',
  },
  {
    up: migration_20270102_190741_brisanje_i_skice_izbora.up,
    down: migration_20270102_190741_brisanje_i_skice_izbora.down,
    name: '20270102_190741_brisanje_i_skice_izbora',
  },
  {
    up: migration_20270102_195004_fotografija_usluge.up,
    down: migration_20270102_195004_fotografija_usluge.down,
    name: '20270102_195004_fotografija_usluge'
  },
];
