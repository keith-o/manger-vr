# The night in Bethlehem

A walkable VR room: the lower animal room of a first-century house near Bethlehem.
Everything is in this folder. Vite copies it into the site as it is, so there is nothing to build.

## See it in a Quest 3

This copy is live at https://keith-o.github.io/manger-vr/night/

To host it somewhere else, VR needs a normal https web address. Any static host works:

1. **GitHub Pages:** make a repository, upload every file in this folder to it, then Settings > Pages > Deploy from branch > main.
2. **Render:** New > Static Site, point it at the repository, publish directory `.`
3. Open the address in the Quest's browser and press **Enter VR**.

## On a Mac, without hosting

    cd path/to/this/folder
    python3 -m http.server 8000

Then open http://localhost:8000

(Opening index.html by double-clicking does not work; browsers block it from loading its own files.)

## Controls

| | Headset | Computer | Phone |
|---|---|---|---|
| Look | your head | drag | drag |
| Walk | your feet, or left stick | W A S D or arrows, scroll | the circle |
| Turn | your body, or right stick | drag | drag |
| Jump to a spot | hold trigger, aim, release | | |
| Kneel | kneel | C | Kneel button |

## Files

- `index.html`: the whole viewer, readable and commented
- `room.json`: geometry (compressed)
- `room0-3.jpg`: surfaces with the light baked in; the `-small` versions are for phones
- `grain.jpg`, `wood.jpg`: fine stone, weave and wood grain, seen up close
- `hills.webp`, `moon.png`: the view out of the door
- `sound.js`, `night.mp3`, `owl.mp3`: the night outside; loudness is set by `LEVEL` at the top
- `hands.js`, `hands.json`: the silver hands seen in VR
- `three.*.min.js`: three.js r180 (MIT)

Surface materials are from Poly Haven (CC0). The moon is NASA's LRO colour map (public domain). Sheep recordings are by
odilonmarcenaro (121951) and zwier (200329) on Freesound (CC0).

`owl.mp3` is adapted (cut, filtered, echo added) from a little owl recorded by Joost van Bruggen,
https://xeno-canto.org/431980, CC BY-SA. `owl.mp3` stays under that same licence.

The hand model is the generic hand from the WebXR Input Profiles project (MIT, (c) 2019 Amazon).

The geometry, light, bell, air and lamp sounds were made for this room.
