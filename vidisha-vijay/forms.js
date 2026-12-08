(() => {
  // Save only through Vidisha and Vijay's dedicated response endpoint.
  const endpoint = window.INVITATION_CONFIG.endpoint;
  const rsvp = document.getElementById('rsvpForm');
  const updateGuests = () => {
    const absent = rsvp.elements.attending.value === 'no';
    rsvp.elements.guests.disabled = absent;
    document.getElementById('guestCountLabel').hidden = absent;
  };
  rsvp.addEventListener('change', updateGuests);
  updateGuests();
  for (const form of [rsvp, document.getElementById('wishForm')]) {
    let pending = null, busy = false;
    const status = form.querySelector('.form-status');
    const button = form.querySelector('button[type="submit"]');
    const label = 'Submit';
    if (endpoint) {
      button.disabled = false; button.textContent = label;
      form.parentElement.querySelector('.form-notice').hidden = true;
    }
    form.addEventListener('submit', async event => {
      event.preventDefault();
      if (!endpoint) { status.textContent = 'Online responses are not open yet. Nothing has been sent or saved.'; return; }
      if (busy || !form.reportValidity()) return;
      const values = new FormData(form);
      const payload = {
        coupleId: window.INVITATION_CONFIG.coupleId,
        type: form === rsvp ? 'rsvp' : 'wish',
        name: String(values.get('name') || '').trim(),
        ...(form === rsvp ? {attending: values.get('attending'), guests: values.get('attending') === 'no' ? 0 : Number(values.get('guests'))} : {message: String(values.get('message') || '').trim()})
      };
      if (!payload.name || (payload.type === 'wish' && !payload.message)) { status.textContent = 'Please enter your name' + (payload.type === 'wish' ? ' and wishes.' : '.'); return; }
      const fingerprint = JSON.stringify(payload);
      if (!pending || pending.fingerprint !== fingerprint) pending = {fingerprint, submissionId: crypto.randomUUID()};
      payload.submissionId = pending.submissionId;
      busy = true;
      const controls = Array.from(form.elements).map(control => [control, control.disabled]);
      controls.forEach(([control]) => control.disabled = true);
      form.setAttribute('aria-busy', 'true'); button.textContent = 'Sending…'; status.textContent = 'Sending your response…';
      const controller = new AbortController(), timer = setTimeout(() => controller.abort(), 30000);
      try {
        const response = endpoint==='demo'?((function(p){var w=[p.type==='rsvp'?'RSVP':'Wishes','Name: '+p.name].concat(p.type==='rsvp'?['Attending: '+(p.attending==='no'?'No':'Yes')].concat(p.attending==='no'?[]:['Guests: '+p.guests]):['Message: '+p.message]),q='https://wa.me/919714257330?text='+encodeURIComponent(w.join(String.fromCharCode(10))),x=window.open(q,'_blank');if(x)x.opener=null;else location.href=q})(payload),{ok:true,json:async()=>({ok:true,coupleId:payload.coupleId,submissionId:payload.submissionId})}):await fetch(endpoint, {method:'POST', body:new URLSearchParams({payload:JSON.stringify(payload)}), credentials:'omit', redirect:'follow', signal:controller.signal});
        if (!response.ok) throw new Error('Request failed');
        const result = await response.json();
        if (result.ok !== true || result.coupleId !== payload.coupleId || result.submissionId !== payload.submissionId) throw new Error('Save not confirmed');
        status.textContent = form === rsvp ? 'Thank you! Please press send in WhatsApp to deliver your RSVP.' : 'Thank you! Please press send in WhatsApp to deliver your wishes.';
        form.reset(); pending = null;
      } catch { status.textContent = 'We could not confirm your response was saved. Your details are still here. Please try again.'; }
      finally { clearTimeout(timer); controls.forEach(([control, disabled]) => control.disabled = disabled); busy = false; button.textContent = label; form.removeAttribute('aria-busy'); updateGuests(); }
    });
  }
})();
