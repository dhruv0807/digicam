"""Use the site's 100-unit artwork as flat ink on the housing and LCD trim."""
from io_curve_svg.import_svg import SVGPathParser

marks = json.loads((D.parent / 'src/data/wordmarks.json').read_text())

def imprint(x, y, z, name, height, mat, angle=0, code=''):
    mark = marks[name]
    width = height * mark['width'] / 100
    code_width = height * (.54 * len(code) + .32) if code else 0
    if code:
        offset = width / 2 + .12 * height
        text(x + offset*cos(angle), y + offset*sin(angle), z, code, height*.74, mat, angle)
    def local(u, v):
        return ((u - mark['width']/2)*height/100, (50-v)*height/100, 0)

    for path in mark['paths']:
        parser = SVGPathParser(path, True)
        parser.parse()
        curve = bpy.data.curves.new(name, 'CURVE')
        curve.dimensions = '2D'
        curve.fill_mode = 'BOTH'
        curve.resolution_u = 5
        for contour in parser.getSplines():
            points = contour['points']
            if len(points) < 2:
                continue
            spline = curve.splines.new('BEZIER')
            spline.use_cyclic_u = True
            spline.bezier_points.add(len(points)-1)
            for pt, src in zip(spline.bezier_points, points):
                pt.co = local(src['x'], src['y'])
                pt.handle_left_type = pt.handle_right_type = 'FREE'
                pt.handle_left = local(*src['handle_left']) if src['handle_left'] else pt.co
                pt.handle_right = local(*src['handle_right']) if src['handle_right'] else pt.co
        o = obj(name, curve, mat)
        o.location = (x - code_width*cos(angle)/2, y - code_width*sin(angle)/2, z)
        o.rotation_euler.z = angle
