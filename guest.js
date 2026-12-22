(() => {
  const status = document.querySelector('#guest-status');
  try {
    const {id,fields,ar} = Invitation.fromLink(location.hash);
    document.title = fields.headline + ' · Invitation';
    document.querySelector('#guest-card').innerHTML = INVITE_RENDER.renderFullCard(id,fields);
    const dialog = document.querySelector('#camera');
    const video = dialog.querySelector('video');
    dialog.querySelector('.camera-caption').textContent = fields.headline;
    dialog.querySelector('button').onclick = () => dialog.close();
    const stop = () => {
      video.srcObject?.getTracks().forEach(track=>track.stop());
      video.srcObject=null;
    };
    dialog.addEventListener('close', stop);
    window.addEventListener('pagehide', stop);
    async function camera() {
      status.textContent='';
      dialog.showModal();
      try {
        const stream = await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'},audio:false});
        if (dialog.open) video.srcObject=stream;
        else stream.getTracks().forEach(track=>track.stop());
      } catch {
        dialog.close();
        status.textContent='Camera unavailable. Open this invitation over HTTPS and allow camera access to see the live overlay.';
      }
    }
    StudioUI.guestActions(document.querySelector('#guest-actions'),{fields,camera:ar ? camera : null});
  } catch {
    status.textContent='This invitation link is incomplete. Please ask the host for a fresh copy.';
  }
})();
