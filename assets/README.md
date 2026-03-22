# Assets — Bobik Mario

Sem patří veškerá grafika hry ve stylu Adventure Time.

## Struktura složek

### `hlavni-postava/`
Sprity a animace hlavní hratelné postavy:
- idle (stojí)
- walk / run (chůze, běh)
- jump (skok)
- fall (pád)
- stomp (sešlápnutí nepřítele)
- death (smrt)
- power-up (zvětšení / power-up stav)

### `zaporaci/`
Sprity nepřátel:
- blob monster (základní nepřítel)
- candy creature (Level 2 — Candy Kingdom)
- ice imp (Level 3 — Ice Kingdom)
- fire demon (Level 4 — Fire Kingdom)
- každý nepřítel: walk, stun, death animace

### `krajina/`
Pozadí a tileset pro jednotlivé levely:
- **level-1/** — Ooo, otevřená krajina (zelená, modrá obloha)
- **level-2/** — Candy Kingdom (růžová, fialová)
- **level-3/** — Ice Kingdom (ledová modrá, bílá)
- **level-4/** — Fire Kingdom (oranžová, červená)
- **level-5/** — Dungeon (tmavá, neonové akcenty)
- parallax vrstvy (vrstva-1 až vrstva-5 pro každý level)
- tile bloky (zem, platformy, breakable bloky, question bloky)

### `ostatni-graficke-prvky/`
Vše ostatní:
- collectibles (gems, mince, magic items)
- power-upy (grow, speed, extra life)
- UI prvky (srdíčka pro životy, score panel, tlačítka)
- particles (prach, světýlka, exploze)
- logo hry / title screen

## Doporučené formáty
- **PNG** s průhledností (alfa kanál)
- Rozlišení spritu: **64×64 px** pro postavy, **32×32 px** pro tile bloky
- Spritesheets: jedna PNG s všemi snímky animace v řadě
- Pojmenování: `postava_idle_01.png`, `postava_walk_01.png` atd.
