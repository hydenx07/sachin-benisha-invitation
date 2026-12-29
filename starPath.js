// Shared screen-space velocity. Each canvas uses its own coordinate scale.
export const slope=.26
export const speed=width=>(width/2+134)/500
export function approach(target,width){
 const distance=Math.min(target.x+12,(target.y+12)/slope)
 return {fromX:target.x-distance,fromY:target.y-distance*slope,duration:distance/speed(width)}
}
