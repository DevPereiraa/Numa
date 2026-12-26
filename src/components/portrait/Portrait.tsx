import { useId } from 'react'
import type { Look } from '@/types'
import { mix, shade } from '@/utils/color'
import { HairBack, HairFront } from './Hair'

/** [light, base, shadow, deep line] */
const SKIN = [
  ['#fbe3d3', '#f1c9b1', '#d99f85', '#a5614c'],
  ['#f8dcc3', '#e8bd9b', '#c98f6c', '#8f5338'],
  ['#f0c8a4', '#d9a27a', '#b2764f', '#784529'],
  ['#dfae84', '#bd8258', '#935a36', '#5c331c'],
  ['#c08a62', '#94603d', '#6b4027', '#402213'],
  ['#9a6b4c', '#6b4330', '#472a1d', '#271510'],
]

/** full: the figure seen from above. bust: card crop. head: avatar crop. */
const CROPS = { full: '40 0 720 880', bust: '100 24 600 620', head: '158 62 484 484' }

interface Props { look: Look; crop?: keyof typeof CROPS; title?: string; className?: string }

/**
 * A parametric portrait. Everybody shares the same construction (large head,
 * tapering body, tiny shoes) and differs through skin, hair, clothes and details.
 */
export function Portrait({ look, crop = 'head', title, className }: Props) {
  const id = useId().replace(/:/g, '')
  const [light, base, shadow, deep] = SKIN[look.skin] ?? SKIN[2]
  const top = look.topColor
  const topDark = shade(top, -0.22)
  const topLine = shade(top, -0.38)
  const lips = look.lips ?? mix(base, '#a8483f', 0.42)
  const brow = look.hair === 'scarf' || look.hair === 'bald' ? look.hairColor : shade(look.hairColor, -0.15)
  const url = (name: string) => `url(#${id}-${name})`
  const full = crop === 'full'

  return (
    <svg viewBox={CROPS[crop]} className={className} role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true} preserveAspectRatio="xMidYMax meet">
      <defs>
        <radialGradient id={`${id}-face`} cx="0.42" cy="0.36" r="0.72">
          <stop offset="0" stopColor={light} /><stop offset="0.55" stopColor={base} /><stop offset="1" stopColor={shadow} />
        </radialGradient>
        <linearGradient id={`${id}-neck`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={shade(shadow, -0.12)} /><stop offset="1" stopColor={base} />
        </linearGradient>
        <linearGradient id={`${id}-top`} x1="0.1" y1="0" x2="0.7" y2="1">
          <stop offset="0" stopColor={shade(top, 0.12)} /><stop offset="0.5" stopColor={top} /><stop offset="1" stopColor={topDark} />
        </linearGradient>
        <linearGradient id={`${id}-sleeve`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={shade(top, 0.14)} /><stop offset="0.55" stopColor={shade(top, -0.05)} /><stop offset="1" stopColor={topDark} />
        </linearGradient>
        <radialGradient id={`${id}-blush`}><stop offset="0" stopColor={lips} stopOpacity="0.34" /><stop offset="1" stopColor={lips} stopOpacity="0" /></radialGradient>
        <radialGradient id={`${id}-ground`}><stop offset="0" stopColor="#000" stopOpacity="0.38" /><stop offset="1" stopColor="#000" stopOpacity="0" /></radialGradient>
        <linearGradient id={`${id}-lens`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff" stopOpacity="0.42" /><stop offset="0.5" stopColor="#fff" stopOpacity="0.05" /><stop offset="1" stopColor="#fff" stopOpacity="0.2" /></linearGradient>
      </defs>

      {full && (
        <g>
          <ellipse cx="412" cy="838" rx="230" ry="34" fill={url('ground')} />
          {/* legs and shoes, far away from the viewer */}
          <path d="M330 716 C332 762 346 800 360 822 L396 822 L400 760 L406 822 L442 822 C456 800 470 762 472 716Z" fill="#3c4a66" />
          <path d="M400 742 L399 822" stroke="#2a3550" strokeWidth="3" fill="none" />
          <path d="M352 818 C342 836 344 854 362 855 C382 856 396 848 395 818Z M450 818 C460 836 458 854 440 855 C420 856 406 848 407 818Z" fill="#17151b" />
          <path d="M351 846 Q371 858 393 846 M451 846 Q431 858 409 846" stroke="#f4f2f5" strokeWidth="5" fill="none" strokeLinecap="round" />
        </g>
      )}

      <HairBack look={look} />

      {/* one garment: sleeves with elbows out, hands resting behind the hips */}
      <g>
        <ellipse cx="300" cy="712" rx="30" ry="21" fill={base} transform="rotate(34 300 712)" />
        <ellipse cx="500" cy="712" rx="30" ry="21" fill={shadow} transform="rotate(-34 500 712)" />
        <path d="M330 474 C262 474 186 492 138 540 C104 574 106 612 142 640 C182 672 236 698 284 716 C298 704 306 690 308 676 L330 600Z" fill={url('sleeve')} />
        <path d="M470 474 C538 474 614 492 662 540 C696 574 694 612 658 640 C618 672 564 698 516 716 C502 704 494 690 492 676 L470 600Z" fill={url('sleeve')} />
        <path d="M470 474 C538 474 614 492 662 540 C696 574 694 612 658 640 C618 672 564 698 516 716 C502 704 494 690 492 676 L470 600Z" fill={topDark} opacity="0.32" />
        <path d="M150 632 C188 632 236 652 282 690 M128 596 C172 584 216 598 252 628 M650 632 C612 632 564 652 518 690 M672 596 C628 584 584 598 548 628 M196 520 C226 528 250 544 268 566 M604 520 C574 528 550 544 532 566" stroke={topLine} strokeOpacity="0.24" strokeWidth="4" fill="none" strokeLinecap="round" />
        <path d="M284 716 C298 704 306 690 308 676 L298 664 C294 682 284 696 268 706Z M516 716 C502 704 494 690 492 676 L502 664 C506 682 516 696 532 706Z" fill={topLine} opacity="0.3" />
      </g>
      <path d="M296 476 C262 500 268 560 280 610 C290 660 306 706 318 738 C340 756 460 756 482 738 C494 706 510 660 520 610 C532 560 538 500 504 476Z" fill={url('top')} />
      <path d="M274 566 C280 620 300 690 318 738 M526 566 C520 620 500 690 482 738" stroke={topLine} strokeOpacity="0.3" strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d="M318 738 C340 756 460 756 482 738 L478 724 C452 738 348 738 322 724Z" fill={topLine} opacity="0.35" />

      {/* neck */}
      <path d={look.top === 'shirt' ? 'M342 446 L342 520 C352 580 384 616 400 626 C416 616 448 580 458 520 L458 446Z' : 'M342 446 L332 490 C336 548 366 584 400 584 C434 584 464 548 468 490 L458 446Z'} fill={url('neck')} />

      {look.top === 'shirt' && (
        <g>
          <path d="M400 624 L396 748" stroke={topLine} strokeOpacity="0.5" strokeWidth="3" />
          <path d="M338 486 C300 496 276 512 272 528 L342 610 L400 628 C370 594 348 548 338 486Z" fill={shade(top, 0.16)} stroke={topLine} strokeOpacity="0.32" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M462 486 C500 496 524 512 528 528 L458 610 L400 628 C430 594 452 548 462 486Z" fill={shade(top, 0.05)} stroke={topLine} strokeOpacity="0.32" strokeWidth="2.5" strokeLinejoin="round" />
          {[656, 692, 726].map((y) => <circle key={y} cx="399" cy={y} r="4.5" fill={topLine} opacity="0.6" />)}
          <path d="M432 648 L480 640 L474 690 L434 694Z" fill="none" stroke={topLine} strokeOpacity="0.35" strokeWidth="2.5" />
        </g>
      )}
      {look.top === 'tee' && <path d="M328 484 C332 552 366 588 400 588 C434 588 468 552 472 484 L494 488 C488 572 446 608 400 608 C354 608 312 572 306 488Z" fill={shade(top, -0.12)} />}
      {look.top === 'turtle' && (
        <g>
          <path d="M328 470 C326 520 330 556 344 574 C378 592 422 592 456 574 C470 556 474 520 472 470Z" fill={shade(top, 0.08)} />
          <path d="M330 540 C360 562 440 562 470 540" stroke={topLine} strokeOpacity="0.4" strokeWidth="3" fill="none" />
        </g>
      )}
      {look.top === 'blazer' && (
        <g>
          <path d="M330 490 L400 716 L470 490 C450 470 350 470 330 490Z" fill="#f7f4f1" />
          <path d="M344 470 C352 540 380 580 400 594 C420 580 448 540 456 470Z" fill={url('neck')} />
          <path d="M328 480 C286 494 274 512 274 524 L306 596 L294 616 L396 736 L400 712 C362 632 340 560 328 480Z" fill={shade(top, 0.1)} stroke={topLine} strokeOpacity="0.4" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M472 480 C514 494 526 512 526 524 L494 596 L506 616 L404 736 L400 712 C438 632 460 560 472 480Z" fill={shade(top, -0.04)} stroke={topLine} strokeOpacity="0.4" strokeWidth="2.5" strokeLinejoin="round" />
        </g>
      )}

      {/* ears */}
      {look.hair !== 'scarf' && (
        <g>
          <ellipse cx="273" cy="352" rx="19" ry="35" fill={base} /><ellipse cx="527" cy="352" rx="19" ry="35" fill={shadow} />
          <path d="M268 334 Q258 352 272 372 M532 334 Q542 352 528 372" stroke={deep} strokeOpacity="0.4" strokeWidth="4" fill="none" strokeLinecap="round" />
          {look.earrings && <g fill="none" stroke="#d9a93f" strokeWidth="5"><circle cx="268" cy="402" r="13" /><circle cx="532" cy="402" r="13" /></g>}
        </g>
      )}

      {/* face */}
      <path d="M400 532 C352 532 306 484 285 412 C270 354 266 274 290 220 C314 168 358 150 400 150 C442 150 486 168 510 220 C534 274 530 354 515 412 C494 484 448 532 400 532Z" fill={url('face')} />
      <path d="M515 412 C494 484 448 532 400 532 C376 532 353 520 333 500 C400 524 470 470 492 380 C500 340 506 280 500 200 C532 270 530 354 515 412Z" fill={shadow} opacity="0.36" />
      <ellipse cx="318" cy="404" rx="40" ry="30" fill={url('blush')} /><ellipse cx="482" cy="404" rx="40" ry="30" fill={url('blush')} />

      {look.beard === 'full' && (
        <path d="M282 372 C284 398 292 446 318 486 C342 522 372 540 400 540 C428 540 458 522 482 486 C508 446 516 398 518 372 C506 408 486 428 462 428 C440 414 420 418 400 424 C380 418 360 414 338 428 C314 428 294 408 282 372Z" fill={look.hairColor} />
      )}
      {look.beard === 'stubble' && (
        <path d="M284 392 C290 430 304 466 324 490 C346 520 374 534 400 534 C426 534 454 520 476 490 C496 466 510 430 516 392 C502 424 484 434 460 432 C440 420 420 422 400 426 C380 422 360 420 340 432 C316 434 298 424 284 392Z" fill={look.hairColor} opacity="0.26" />
      )}

      {/* brows */}
      <path d="M306 300 C322 282 350 278 374 290 L372 299 C350 290 326 292 308 306Z" fill={brow} />
      <path d="M494 300 C478 282 450 278 426 290 L428 299 C450 290 474 292 492 306Z" fill={brow} />

      {/* eyes, looking up at you */}
      {[343, 457].map((cx, i) => (
        <g key={cx}>
          <path d={`M${cx - 31} 344 Q${cx - 2} 312 ${cx + 31} 342 Q${cx + 2} 366 ${cx - 31} 344Z`} fill="#fdfbf8" />
          <circle cx={cx} cy="338" r="15.5" fill="#3a2418" /><circle cx={cx} cy="338" r="15.5" fill="none" stroke="#1a0f0a" strokeWidth="2" />
          <circle cx={cx} cy="338" r="7.5" fill="#0d0706" /><circle cx={cx + 5} cy="332" r="4.4" fill="#fff" /><circle cx={cx - 5} cy="343" r="2" fill="#fff" opacity="0.6" />
          <path d={`M${cx - 33} 346 Q${cx - 2} 308 ${cx + 33} 342`} stroke="#1c110d" strokeWidth={look.lips ? 6.5 : 4.5} fill="none" strokeLinecap="round" />
          <path d={`M${cx - 28} 326 Q${cx} 302 ${cx + 28} 324`} stroke={deep} strokeOpacity="0.42" strokeWidth="2.6" fill="none" strokeLinecap="round" />
          {look.lips && <path d={i === 0 ? `M${cx - 32} 345 l-10 -7 M${cx - 26} 336 l-8 -9` : `M${cx + 32} 342 l10 -7 M${cx + 26} 334 l8 -9`} stroke="#1c110d" strokeWidth="3.6" strokeLinecap="round" />}
          <path d={`M${cx - 22} 362 Q${cx} 372 ${cx + 22} 360`} stroke={deep} strokeOpacity="0.2" strokeWidth="3" fill="none" strokeLinecap="round" />
        </g>
      ))}

      {/* nose */}
      <path d="M390 318 C386 352 380 378 374 394 C370 410 382 416 400 418 C418 416 430 410 426 394 C420 380 414 352 410 318 C406 312 394 312 390 318Z" fill={light} opacity="0.36" />
      <path d="M376 398 C370 410 378 417 387 415 C394 422 406 422 413 415 C422 417 430 410 424 398" stroke={deep} strokeOpacity="0.62" strokeWidth="4" fill="none" strokeLinecap="round" />
      <ellipse cx="398" cy="396" rx="8" ry="6" fill="#fff" opacity="0.3" />

      {/* mouth */}
      <path d="M358 457 C374 447 388 443 400 449 C412 443 426 447 442 457 C426 462 412 460 400 461 C388 460 374 462 358 457Z" fill={shade(lips, -0.12)} />
      <path d="M358 457 C374 463 388 461 400 462 C412 461 426 463 442 457 C432 478 416 484 400 484 C384 484 368 478 358 457Z" fill={lips} />
      <path d="M353 455 C372 464 388 461 400 462.5 C412 461 428 464 447 455" stroke={shade(lips, -0.5)} strokeWidth="3.4" fill="none" strokeLinecap="round" />
      <path d="M386 473 Q400 478 414 473" stroke="#fff" strokeOpacity="0.34" strokeWidth="4" fill="none" strokeLinecap="round" />

      {look.freckles && (
        <g fill={deep} opacity="0.4">
          {[[306, 384], [320, 396], [334, 386], [348, 398], [326, 410], [362, 390], [384, 372], [408, 376], [396, 386], [436, 390], [452, 400], [466, 386], [480, 398], [494, 386], [474, 410], [312, 402], [488, 408]].map(([x, y]) => (
            <circle key={`${x}${y}`} cx={x} cy={y} r="2.5" />
          ))}
        </g>
      )}

      <HairFront look={look} />

      {look.glasses && (
        <g fill={url('lens')} stroke={look.glasses === 'round' ? '#8d7f74' : '#26222b'} strokeWidth={look.glasses === 'round' ? 6 : 8} strokeLinejoin="round">
          {look.glasses === 'round' ? (
            <>
              <path d="M284 330 C284 304 306 298 340 300 C374 302 390 312 388 340 C386 374 366 392 338 392 C306 392 284 368 284 330Z" />
              <path d="M516 330 C516 304 494 298 460 300 C426 302 410 312 412 340 C414 374 434 392 462 392 C494 392 516 368 516 330Z" />
            </>
          ) : (
            <><rect x="286" y="306" width="102" height="72" rx="17" /><rect x="412" y="306" width="102" height="72" rx="17" /></>
          )}
          <path d="M388 334 Q400 324 412 334 M284 326 L266 332 M516 326 L534 332" fill="none" strokeLinecap="round" />
        </g>
      )}
    </svg>
  )
}
