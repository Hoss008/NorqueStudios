import React from 'react';

/* ========================================================================= */
/* NORQUE CIRCLE BRAND MARK                                                  */
/* Shows public/favicon.svg (the interlocked "N S" circles), so the mark on  */
/* the page and the browser tab icon always match                            */
/* ========================================================================= */
const base = import.meta.env.BASE_URL.endsWith('/')
  ? import.meta.env.BASE_URL
  : `${import.meta.env.BASE_URL}/`;

export default function NorqueCircleLogo({ className = "w-full h-auto" }) {
  return (
    <img
      src={`${base}favicon.svg`}
      alt="Norque Studios Brand Mark"
      width="304"
      height="153"
      draggable={false}
      className={className}
    />
  );
}
