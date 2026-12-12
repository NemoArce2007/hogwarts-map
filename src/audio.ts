// An opt-in soundscape of wind, sustained notes and sparse glass harmonics. No audio requests.
export function soundscape() {
  let ctx:AudioContext|undefined, master:GainNode
  let timer:number|undefined
  let i=0
  const sequence=[74,81,84,88,86,81,79,76,72,79,83,86,84,79,76,74]
  function note(key:number,duration:number,volume:number,attack:number,delay=0){
    const time=ctx!.currentTime+delay, osc=ctx!.createOscillator(),g=ctx!.createGain()
    osc.frequency.value=440*Math.pow(2,(key-69)/12)
    g.gain.setValueAtTime(.0001,time)
    g.gain.exponentialRampToValueAtTime(volume,time+attack)
    g.gain.exponentialRampToValueAtTime(.0001,time+duration)
    osc.connect(g).connect(master)
    osc.start(time)
    osc.stop(time+duration+.01)
  }
  function beat() {
    if(!ctx||ctx.state!=='running')return
    const k=sequence[i%sequence.length]
    if(i%4===0){
      const root=[38,34,36,33][(i/4)%4]
      for(const offset of [0,7,12,19])note(root+offset,11,.036,2.2,offset*.052)
    }
    note(k,5,.041,.042)
    note(k+12,2,.007,.022)
    note(k,4,.013,.061,.45)
    i++
  }
  return async (enable:boolean)=>{
    if(!ctx){
      ctx=new AudioContext()
      master=ctx.createGain()
      master.gain.value=0
      master.connect(ctx.destination)
      const wind=ctx.createBuffer(1,ctx.sampleRate*6,ctx.sampleRate)
      const data=wind.getChannelData(0)
      for(let i=0;i<data.length;i++)data[i]=(Math.random()-.5)*.055
      const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter()
      filter.frequency.value=570
      source.buffer=wind;source.loop=true
      source.connect(filter).connect(master)
      source.start()
    }
    clearInterval(timer)
    clearTimeout(timer)
    if(enable){
      await ctx.resume()
      master.gain.setTargetAtTime(.67,ctx.currentTime,.24)
      beat()
      timer=window.setInterval(beat,1690)
    }else{
      master.gain.setTargetAtTime(0,ctx.currentTime,.1)
      timer=window.setTimeout(()=>ctx?.suspend(),550)
    }
  }
}
