import { Object3D as Group } from "three/src/core/Object3D.js";
import type { Pose } from "./pose";

// Matches the buffer order in scripts/geometry.mjs.
const [rod, washer, cap, socket, ring, collar, handle, lip, stem, gasket] = [3,4,5,6,7,8,9,10,11,12];
const [red, dark, metal, inset] = [1,2,3,4];
const stemStart = .93, stemLength = .54;

export function makeDie(mounts: number[][]) {
    const root = new Group();
    const parts: { mesh: Group, geometry: number, kind: number, fine: boolean }[] = [];
    function fit(parent: Group, geometry: number, kind: number, x: number, y: number, z: number) {
        const mesh = new Group();
        parts.push({ mesh, geometry, kind, fine: geometry === washer || geometry === ring });
        mesh.position.set(x,y,z);
        parent.add(mesh);
        return mesh;
    }
    const thickness = [.232,.122,.282];
    const plates = thickness.map((_, i) => {
        const group = new Group();
        fit(group,i,i,0,0,0);
        root.add(group);
        return group;
    });
    const rods = mounts.map(([x,y], index) => {
        const shaft = fit(root, rod, metal,x,y,0);
        shaft.rotation.x = Math.PI/2;
        const head = new Group();
        head.position.set(x,y,0);
        root.add(head);
        fit(head, cap, metal,0,0,0).rotation.x = Math.PI/2;
        fit(head, socket, inset,0,0,.032).rotation.set(Math.PI/2, index*.7,0);
        fit(head, ring, metal,0,0,.029);
        for (let i=0;i<3;i++) {
            fit(plates[i],washer,i===2 ? metal : dark,x,y,thickness[i]/2-.004);
        }
        fit(plates[2],collar,metal,x,y,.158).rotation.x = Math.PI/2;
        return { shaft,head };
    });

    const pin = new Group();
    root.add(pin);
    fit(pin,handle,red,.47,0,0).rotation.z = -Math.PI/2;
    fit(pin,lip,red,0,0,0).rotation.y = Math.PI/2;
    const pinShaft = fit(pin,stem,metal,0,0,0);
    pinShaft.rotation.z = -Math.PI/2;
    const [rodX, rodY] = mounts[2];
    const slider = fit(root,collar,metal,rodX,rodY,0);
    slider.rotation.x = Math.PI/2;
    const seal = fit(plates[2],gasket,inset,-1.512,0,0);
    seal.rotation.y = Math.PI/2;

    return {
        parts,
        update(r: Pose) {
            root.rotation.set(r.ax,r.ay,r.az,"ZXY");
            for (let i=0;i<plates.length;i++) {
                const plate = plates[i];
                plate.position.set(0,0,r.z[i]+r.slide[i]);
                plate.scale.z = 1+(.289/thickness[i]-1)*r.print;
            }
            const end = r.z[0]+.094+.59*r.spread*(1-r.print)+r.print*(.09+r.slide[0]);
            for (const { head,shaft } of rods) {
                head.position.z = end;
                const start = r.z[2]+r.print*r.slide[2];
                shaft.position.z = (end+start)*.5;
                shaft.scale.y = end-start;
            }
            seal.position.y = r.sealY;
            seal.position.z = r.sealZ/plates[2].scale.z;
            seal.scale.setScalar(1-.2*r.print);
            // A tucked handle must stop at the socket so the red grip
            // doesn't poke through the face of a plate as it passes.
            const grip = r.onRod ? Math.min(1,(seal.position.x-r.pin[0])/stemStart) : 1-.35*r.print;
            pin.scale.set(grip,1-.21*r.print,1-.21*r.print);
            pin.position.set(r.pin[0],r.pin[1],r.pin[2]);
            // Keep the stem seated in the handle while its other end slides
            // on the rod. The narrower shaft fits inside the thin red plate.
            const length = r.onRod ? (rodX-r.pin[0])/grip-stemStart : stemLength;
            const radiusScale = r.onRod ? .58 : 1;
            pinShaft.position.x = stemStart+length/2;
            pinShaft.scale.set(radiusScale,length/stemLength,radiusScale);
            slider.position.z = r.pin[2];
            slider.visible = r.onRod;
            // Pin has left the shaft to register the sheet for the last press.
            pin.visible = seal.visible = !r.finalPress;
            root.updateMatrixWorld();
        }
    };
}
