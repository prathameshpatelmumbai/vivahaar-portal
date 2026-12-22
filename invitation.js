/* Only the invitation fields travel in the guest URL. */
window.Invitation = (() => {
  const {templates} = window.STUDIO_DATA;
  function template(id) { return templates.find(t => t.id === id); }
  function fieldsFor(record) {
    const base = template(record.templateId).defaults;
    if (record.fields) return {...base,...record.fields};
    if (record.client) return {...base,headline:record.client,occasion:record.occasion,date:record.date,venue:record.venue,rsvp:record.phone,language:record.language};
    const date = new Date(record.dateLabel);
    const valid = !Number.isNaN(date.getTime());
    const pad = n => String(n).padStart(2,'0');
    return {...base,headline:record.title,occasion:record.occasion,rsvp:record.phone,
      date: valid ? [date.getFullYear(),pad(date.getMonth()+1),pad(date.getDate())].join('-') : base.date,
      time: valid ? pad(date.getHours())+':'+pad(date.getMinutes()) : base.time};
  }
  function link(record, ar=false) {
    const fields = fieldsFor(record);
    const defaults = template(record.templateId).defaults;
    const changes = Object.fromEntries(Object.entries(fields).filter(([key,value])=>key in defaults && defaults[key]!==value));
    const url = new URL('guest.html',location.href);
    url.hash = StudioUI.encode(JSON.stringify([record.templateId,changes,ar]));
    return url.href;
  }
  function fromLink(hash) {
    const [id,changes,ar] = JSON.parse(StudioUI.decode(hash.slice(1)));
    const tpl = template(id);
    if (!tpl || !changes || typeof changes!=='object') throw new Error('Invalid invitation');
    const fields = {...tpl.defaults};
    for (const key of Object.keys(fields)) if (typeof changes[key]==='string') fields[key]=changes[key];
    return {id,fields,ar};
  }
  function download(blob,name) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href=url; a.download=name; a.click();
    setTimeout(()=>URL.revokeObjectURL(url),10000);
  }
  return {fieldsFor,link,fromLink,download};
})();
