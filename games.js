// the games, a slide each (index.html), in this order. A new game:
//   - its entry here, "id" the game's folder in zoxel's gam/, colors its buttons' and borders'. One with a project of its
//     own has "repo", its name on github, on the id's line
//   - games/<id>.jpg, a view in play (1280x720), and games/<id>.png, its icon (square)
//   - its web build comes by itself from its nightly on github (update_play.sh reads the ids here)
const games = [
    {
        id: 'zoxel',
        name: 'Zoxel',
        kind: 'Voxel RPG',
        colors: ['#6abf45', '#16300f'],
        pitch: 'Exploration, discovery, and the strange things that exist beyond the edge of the known world.',
        inside: ['Procedural voxel worlds', 'Walled towns, homes and roads', 'Mountains, forests, lakes and caves',
            'Combat, items and equipment', 'Quests, characters and dialogue', 'Split screen local co-op', 'VR on Quest'],
    },
    {
        id: 'zixel', repo: 'zixel',
        name: 'Zixel',
        kind: '2D platformer',
        colors: ['#7ba3f5', '#1c2a56'],
        pitch: 'Run and jump over rolling hills, seen from the side.',
        inside: ['A new land each world', 'Tap to hop, hold to leap'],
    },
    {
        id: 'zwarm', repo: 'zwarm',
        name: 'Zwarm',
        kind: '2D from above',
        colors: ['#a974e8', '#2f1a4a'],
        pitch: 'One hero, a wide land, and soon the swarm.',
        inside: ['A new land each world', 'Water and rock in your way', 'The swarm is on its way'],
    },
    {
        id: 'zeland', repo: 'zeland',
        name: 'Zeland',
        kind: '3D island walk',
        colors: ['#8ed3f2', '#153342'],
        pitch: 'Smooth land to wander, no blocks in sight.',
        inside: ['An island to walk', 'Smooth hills to climb'],
    },
    {
        id: 'zedit', repo: 'zedit',
        name: 'Zedit',
        kind: 'The editor',
        colors: ['#e0a84e', '#3a2708'],
        pitch: 'The windows and node graphs the games are made with.',
        inside: ['Node graphs for textures, models and sounds', 'Dockable windows', 'Everything in a world, open to look at'],
    },
];
