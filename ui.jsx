import React from 'react';
import {createRoot} from 'react-dom/client';
import {Slot} from '@radix-ui/react-slot';
import {cva} from 'class-variance-authority';
import {motion, useReducedMotion} from 'framer-motion';
import {gsap} from 'gsap';
import qr from 'qrcode-generator';
import LZString from 'lz-string';

// shadcn/ui Button, adapted to the portal's existing button styles.
const buttonVariants = cva('btn', {variants:{variant:{default:'primary',outline:''}}, defaultVariants:{variant:'default'}});
function Button({asChild=false,variant,...props}) {
  const Component = asChild ? Slot : 'button';
  return <Component data-slot="button" className={buttonVariants({variant})} {...props}/>;
}

function GuestActions({fields, camera}) {
  const reduced = useReducedMotion();
  const phone = fields.rsvp.replace(/\D/g,'');
  return <motion.div className="guest-actions" initial={reduced ? false : {opacity:0,y:6}} animate={{opacity:1,y:0}}>
    {phone && <Button asChild><a href={'https://wa.me/'+phone+'?text='+encodeURIComponent('Hello, I would like to RSVP for '+fields.headline+'.')}>RSVP on WhatsApp</a></Button>}
    {fields.venue && <Button asChild variant="outline"><a href={'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(fields.venue)} target="_blank" rel="noreferrer">Directions</a></Button>}
    {camera && <Button onClick={camera} variant="outline">Camera experience</Button>}
  </motion.div>;
}

window.StudioUI = {
  guestActions(node, props) { createRoot(node).render(<GuestActions {...props}/>); },
  enter(node) {
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) gsap.fromTo(node,{y:5,opacity:.7},{y:0,opacity:1,duration:.22,clearProps:'transform,opacity',overwrite:true});
  },
  encode: LZString.compressToEncodedURIComponent,
  decode: LZString.decompressFromEncodedURIComponent,
  qrSvg(url, color='#181512') {
    const code=qr(0,'M');
    code.addData(url);
    code.make();
    return code.createSvgTag({cellSize:5,margin:20,scalable:true}).replace('<svg ', '<svg class="qr-svg" aria-label="Invitation QR code" ').replace(/fill="black"/g,'fill="'+color+'"');
  }
};
