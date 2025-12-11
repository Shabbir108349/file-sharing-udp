const connect = document.getElementById('connect')
const send = document.getElementById('send')
const disconnect = document.getElementById('disconnect')
const user = document.getElementById('username');
const username = document.getElementById('user');
let tc = document.getElementById('totalChunks');
let ci = document.getElementById('chunkIndex');


function getWebSocketUrl() {
  const protocol = window.location.protocol === 'https:' ? 'wss' : 'ws';
  // Use same host and port as the page, and endpoint `/socket`
  return `${protocol}://${window.location.host}/socket`;
}

let pc = new RTCPeerConnection({
    iceServers: [{ urls: 'stun:stun.l.google.com:19302' }]
})

let localChannel = pc.createDataChannel('chat');
localChannel.onopen = () =>{
    console.log('local channel open')
    alert('local channel open')
}
localChannel.onmessage = (e) => {
    getMessage(e, 'Remote');
}
localChannel.onclose = () => console.log('local channel close')

pc.onicecandidate = (e) => {
    socket.send(JSON.stringify({ type: 'candidate', candidate: e.candidate }));
}

let remoteChannel;

pc.ondatachannel = (e) => {
    remoteChannel = e.channel
    remoteChannel.onopen = () => {
           console.log('remote channel open')
           alert('remote channel open')
       }
    remoteChannel.onmessage = (e) => {
        getMessage(e, 'Local');
    }
    remoteChannel.onclose = () => console.log('remote channel close')
}

const socketUrl = getWebSocketUrl();
  let  socket = new WebSocket(socketUrl);

socket.onopen = () => console.log('Connected to the server');
socket.onmessage = async (e) => {
    const payload = JSON.parse(e.data);
    if (payload.type === 'offer') {
        await pc.setRemoteDescription(payload.sdp);
        const answer = pc.createAnswer();
        await pc.setLocalDescription(answer);
        socket.send(JSON.stringify({ type: 'answer', sdp: pc.localDescription }));
    } else if (payload.type === 'answer') {
        await pc.setRemoteDescription(payload.sdp);
    } else if (payload.type === 'candidate') {
        try {
            pc.addIceCandidate(payload.candidate);
        } catch (err) {
            console.log(err);
        }
    }
}
socket.onclose = () => console.log("Disconnected from the server")

let isCaller = false;

connect.addEventListener('click', async () => {
    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);
    socket.send(JSON.stringify({ type: 'offer', sdp: pc.localDescription }))
    isCaller = true
    send.style.display = 'block'
})

send.addEventListener('click', async () => {
    const file = document.getElementById('fileUploader').files[0];
    if(file.size > 20*1024*1024){
        alert('file size should be less than 20MB');
        return;
    }
    sendFile(file);
})

const getChannel = () => {
    return isCaller ? localChannel : remoteChannel
}

const CHUNK_SIZE = 16 * 1024;

const sendFile = async (file) => {
    const channel = getChannel();
    const filename = file.name
    const contentType = file.type
    await getChannel().send(JSON.stringify({ type: 'metaData', filename, contentType }))

    file.arrayBuffer().then(buffer => {
        const totalChunks = Math.ceil(buffer.byteLength / CHUNK_SIZE);
        console.log('totalChunks : ', totalChunks);
        tc.style.display = 'block'
        tc.textContent = totalChunks
        channel.send(JSON.stringify({ type: 'totalChunks', totalChunks }))
        let offset = 0;
        let chunkIndex = 1;
        while (offset < buffer.byteLength) {
            const chunk = buffer.slice(offset, offset + CHUNK_SIZE);
            channel.send(chunk);
            console.log('offset ', offset);
            offset += CHUNK_SIZE;
            chunkIndex++;

        }
        channel.send(JSON.stringify({ type: 'endOfFile' }));
    })

}

let receivedChunks = []
let filename, contentType, totalChunks;
let countChunkIndex = 1;

const getMessage = (e, sender) => {

    if (typeof e.data === 'string') {
        const payload = JSON.parse(e.data);
        if (payload.type === 'metaData') {
            countChunkIndex = 1
            filename = payload.filename
            contentType = payload.contentType
        } else if (payload.type === 'totalChunks') {
            totalChunks = payload.totalChunks
            tc.style.display = 'block'
            tc.textContent = totalChunks
        } else if(payload.type ==='chunkIndex'){
             ci.style.display = 'block'
             ci.textContent = payload.countChunkIndex;
        }else if (payload.type === 'endOfFile') {
            const blob = new Blob(receivedChunks, { type: contentType });

            const link = document.createElement("a");
            link.href = URL.createObjectURL(blob);
            link.download = filename;
           link.textContent = `📁 ${sender} sent : ${filename}`;
            document.body.appendChild(link);

            console.log("File received!");
            receivedChunks = []; // reset
        }
    } else {
        receivedChunks.push(e.data);
        console.log('chunk index: ', countChunkIndex);
        ci.style.display = 'block'
        ci.textContent = countChunkIndex
        getChannel().send(JSON.stringify({type:'chunkIndex',countChunkIndex}));
        countChunkIndex++;
    }

}

//function updateProgress(percent) {
//    bar.style.width = percent + "%";
//    bar.textContent = percent + "%";
//}
