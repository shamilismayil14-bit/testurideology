"""Colour + icon for every axis -> src/data/axisStyle.json (icons from Material Design Icons, Apache-2.0)."""
import json, pathlib
root = pathlib.Path(__file__).resolve().parents[1]
MDI = json.load(open(root / 'node_modules/@iconify-json/mdi/icons.json'))['icons']
S = {  # axis: (colour, icon)
    '1': ('#E8590C', 'map-marker-radius'), '2a': ('#1098AD', 'account-group'), '2b': ('#0CA678', 'vote'),
    '2c': ('#2B8A3E', 'scale-balance'), '3': ('#E03131', 'factory'), '4': ('#D6336C', 'heart'),
    '5': ('#AE3EC9', 'eye'), '6': ('#7048E8', 'church'), '7': ('#2F9E44', 'leaf'), '8': ('#1C7ED6', 'earth'),
    '9': ('#C92A2A', 'flag-variant'), '10': ('#F08C00', 'swap-horizontal'), '11': ('#3B5BDB', 'flask'),
    '12': ('#0B7285', 'robot'), '13': ('#5C940D', 'shield-sword'), '14': ('#495057', 'shield-account'),
    '15': ('#F03E3E', 'fire'), '16': ('#E67700', 'home-group'), '17': ('#9C36B5', 'account'),
    '18': ('#C2255C', 'hammer-wrench'), '19': ('#1971C2', 'equal'), '20': ('#845EF7', 'history'),
    '21': ('#D9480F', 'account-hard-hat'), '22': ('#B08800', 'crown'), '23': ('#0C8599', 'airplane'),
    '24': ('#E64980', 'bullhorn'), '25': ('#5F3DC4', 'gavel'), '26': ('#364FC7', 'bank'),
}
C2 = {  # colour of each axis's second pole, so both sides of every bar have their own colour
    '1': '#5F3DC4', '2a': '#862E9C', '2b': '#862E9C', '2c': '#862E9C', '3': '#F59F00', '4': '#8B5E34', '5': '#20C997',
    '6': '#7048E8', '7': '#F76707', '8': '#C92A2A', '9': '#1864AB', '10': '#1098AD', '11': '#E8590C', '12': '#82C91E',
    '13': '#74C0FC', '14': '#FAB005', '15': '#339AF0', '16': '#A61E4D', '17': '#F08C00', '18': '#1C7ED6',
    '19': '#5C3D2E', '20': '#845EF7', '21': '#495057', '22': '#2B8A3E', '23': '#495057', '24': '#7950F2', '25': '#5F3DC4', '26': '#C2255C',
}
out = {}
for k, (c, ic) in S.items():
    out[k] = {'colour': c, 'colour2': C2.get(k, '#868E96'), 'icon': MDI[ic]['body']}
json.dump(out, open(root / 'src/data/axisStyle.json', 'w'))
print(len(out))
