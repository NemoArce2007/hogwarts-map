const inline=document.getElementById('bundled')
const pack=inline ? JSON.parse(inline.textContent!) as {textures: Record<string,string>,crest:string} : undefined
export const textureURL=(name:string)=>pack?.textures[name]??import.meta.env.BASE_URL+name+'.webp'
export const crestURL=pack?.crest??import.meta.env.BASE_URL+'crest.svg'
