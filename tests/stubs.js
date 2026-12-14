// Minimal Web Audio and speech stubs, to exercise the audio code paths in tests
(function(){
 const param=()=>({value:0,setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(v){if(!(v>0))throw new Error('exp ramp to '+v)},setTargetAtTime(){}});
 const node=extra=>Object.assign({connect(n){return n||this},disconnect(){},start(){window.__notes=(window.__notes||0)+1},stop(){},gain:param(),frequency:param(),Q:param(),delayTime:param(),type:''},extra);
 window.AudioContext=function(){const t0=Date.now();return{state:'running',get currentTime(){return (Date.now()-t0)/1000},sampleRate:44100,destination:node(),resume(){},suspend(){},
  createGain:()=>node(),createOscillator:()=>node(),createBiquadFilter:()=>node(),createDelay:()=>node(),createDynamicsCompressor:()=>node(),createBufferSource:()=>node({buffer:null,start(){window.__clips=(window.__clips||0)+1;setTimeout(()=>this.onended&&this.onended(),5)}}),decodeAudioData(buf,ok){const b={duration:buf.byteLength/5000};window.__decoded=(window.__decoded||0)+1;setTimeout(()=>ok&&ok(b),1);return Promise.resolve(b)},
  createBuffer:(c,n)=>({getChannelData:()=>new Float32Array(n)})}};
 const voices=['Samantha','Daniel','Karen','Moira','Rishi','Tessa','Fred','Alex','Zarvox','Google UK English Male'].map((n,i)=>({name:n,lang:i===9?'en-GB':'en-US',localService:i<9}));
 window.__spoken=[];
 window.SpeechSynthesisUtterance=function(t){this.text=t};
 window.speechSynthesis={speaking:false,pending:false,getVoices:()=>voices,addEventListener(){},cancel(){window.__cancels=(window.__cancels||0)+1},
  speak(u){window.__spoken.push({t:u.text,v:u.voice&&u.voice.name,p:u.pitch,r:u.rate});setTimeout(()=>u.onend&&u.onend(),1)}};
})();
