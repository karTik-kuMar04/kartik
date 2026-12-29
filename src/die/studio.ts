// Analytic strip lights. The tool marks stay in part space as the highlights move.
export const vertex = `#version 300 es
    layout(location=0) in vec3 position;
    layout(location=1) in vec3 normal;
    uniform mat4 model[10];
    uniform mat3 normalMatrix[10];
    uniform vec2 origin, scale;
    out vec3 n, part;
    out float front;
    void main() {
        n = normalMatrix[gl_InstanceID] * normal;
        front = normal.z;
        part = position / 8192.;
        vec3 world = (model[gl_InstanceID] * vec4(part, 1.)).xyz;
        gl_Position = vec4(origin + world.xy * scale, -world.z / 40., 1.);
    }`;

export const fragment = `#version 300 es
    precision highp float;
    out vec4 pigment;
    in vec3 n;
    in vec3 part;
    in float front;
    uniform int kind;
    uniform float separation;
    uniform float print;
    uniform float selected;
    float hash21(vec2 p) {
        vec3 k = fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
        k += dot(k,k.yzx+33.33);
        return fract((k.x+k.y)*k.z);
    }
    float strip(float p, float width) { return exp(-p*p/(width*width)); }
    void main() {
        vec3 N = normalize(n);
        vec3 r = reflect(vec3(0.,0.,-1.),N);
        vec2 uv = part.xy;
        vec2 offset = uv-vec2(-.48,.03);
        float radius = length(offset);
        float sweep = dot(normalize(offset+.0001),vec2(.77,.64));
        float t = dot(uv,vec2(.18,.41)) + r.x*.75 + r.y*.81;
        float grain = hash21(floor((uv+part.z*vec2(.3,.38))*825.))-.5;
        float rings = (hash21(vec2(floor(radius*296.),3.))-.5)*.092
            + sin(radius*161.)*.013 + sin(radius*94.)*.01;
        // Feather the smallest machining marks when a ring spans less than a pixel.
        float detail = 1.-smoothstep(.0025,.012,fwidth(radius));
        float finish = grain*.061 + rings*(.38+.62*detail);
        float light = clamp(.32 + dot(N,normalize(vec3(-.43,.84,.44)))*.48,.04,.92);
        float key = strip(r.y+.31*r.x-.76,.21);
        float edge = strip(r.x-.51*r.y+.86,.13);
        float rim = strip(r.y+.6,.10);
        float soft = strip(r.y+.28*r.x+.13,.24);
        float env = .048+light*.30+.60*key+.29*soft+.52*edge+.18*rim;
        env += .35*strip(r.x+.5*r.y-.84,.15);
        float specular = .67*strip(r.y+.34*r.x-.73,.074)+.52*strip(r.x+.82,.064);
        float face = smoothstep(.92,.995,front);
        vec3 color;
        if (kind == 0) {
            float satin = .57+.155*strip(t-.67,.44)+.074*strip(t+.26,.19)
              -.119*strip(t+.57,.26)+.056*sweep*sweep
              +.073*sin(5.*atan(offset.y,offset.x)+r.x*5.)*min(1.,radius);
            satin += .058*uv.y + .061*sin(3.2*t) + finish*.81;
            satin += .054*strip(r.x+.35*r.y-.99,.09);
            satin += .084*strip(t-.32,.20)-.042*strip(t+.46,.42);
            float relief = min(length(uv-vec2(-.47,.01)),
                min(length(vec2(uv.x+1.08,abs(uv.y)-1.65)),
                length(vec2(uv.x-(uv.y>0.?1.06:1.15),abs(uv.y)-1.69))));
            satin -= .145*strip(relief-.08,.06);
            satin += .023*strip(relief-.155,.012);
            satin += .11*strip(t-.05,.35) - .048*strip(t+.91,.17);
            float level = mix(.77*env+finish*.46, satin, face);
            level += specular*(1.-face*.95);
            color = mix(vec3(.94,.954,.98),vec3(1.,.947,.888),smoothstep(.19,.81,level))*level;
        } else if(kind == 1) {
            float red = .25+.39*light+.32*face+env*.19+grain*.049;
            color = vec3(red,red*.10,red*.021);
            color += vec3(1.,.82,.65)*(.36*specular+.13*key+.17*rim+.06*soft);
        } else if(kind == 2) {
            color = vec3(1.,.915,.85)*(.028+.225*env+.061*light+.18*specular+finish*.37);
        } else if(kind == 3) {
            color = vec3(1.,.948,.895)*(.069+env*.74+specular+.06*grain+.12*face);
        } else {
            color = vec3(.023,.017,.013)+env*.056;
        }
        color += vec3(1.,.93,.84)*(.16*pow(1.-abs(N.z),5.))*(kind==4 ? 0. : 1.);
        color *= mix(1.,.86+.22*key+.08*edge,separation);
        if (print > 0.) {
            float brush = hash21(vec2(floor((uv.y+part.z*.06)*1430.),0.))-.5;
            float streak = strip(uv.y-1.94,.034)+.34*strip(uv.y-1.88,.066);
            float sheen = .067+.35*env+.12*specular+.077*grain+.047*brush+.18*streak;
            vec3 steel = vec3(1.,.92,.85)*sheen;
            if (kind==0) steel = mix(steel,color,face);
            steel *= .79+.47*selected;
            color = mix(color,steel,print);
        }
        pigment = vec4(color,1.);
    }`;
