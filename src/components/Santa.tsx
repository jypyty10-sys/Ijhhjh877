/**
 * The MY SANTA mascot — a hand-built vector Santa: layered fur, warm skin
 * gradients and glass lenses, drawn once and scaled by the hero.
 */
export function Santa({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 600 800"
      className={className}
      role="img"
      aria-label="Santa Claus smiling and holding a mug of cocoa"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="coat" x1="0" y1="0" x2="0.35" y2="1">
          <stop offset="0%" stopColor="#F05560" />
          <stop offset="42%" stopColor="#D9232E" />
          <stop offset="100%" stopColor="#96141E" />
        </linearGradient>
        <linearGradient id="coatSide" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#7E0F18" stopOpacity="0" />
          <stop offset="100%" stopColor="#6E0C14" stopOpacity="0.55" />
        </linearGradient>
        <linearGradient id="fur" x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="55%" stopColor="#FBF7F4" />
          <stop offset="100%" stopColor="#DCD3CE" />
        </linearGradient>
        <linearGradient id="furDeep" x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="60%" stopColor="#F4EDE9" />
          <stop offset="100%" stopColor="#CFC5C0" />
        </linearGradient>
        <linearGradient id="skin" x1="0.3" y1="0" x2="0.7" y2="1">
          <stop offset="0%" stopColor="#FCD6BC" />
          <stop offset="60%" stopColor="#F3B99C" />
          <stop offset="100%" stopColor="#E5A184" />
        </linearGradient>
        <radialGradient id="nose" cx="0.38" cy="0.32" r="0.8">
          <stop offset="0%" stopColor="#FBB6AB" />
          <stop offset="60%" stopColor="#EF8F84" />
          <stop offset="100%" stopColor="#D9706A" />
        </radialGradient>
        <linearGradient id="hat" x1="0.1" y1="0" x2="0.9" y2="1">
          <stop offset="0%" stopColor="#F2565F" />
          <stop offset="45%" stopColor="#D9232E" />
          <stop offset="100%" stopColor="#9C1620" />
        </linearGradient>
        <radialGradient id="blush" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0%" stopColor="#F07A70" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#F07A70" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="groundShadow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0%" stopColor="#5B0710" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#5B0710" stopOpacity="0" />
        </radialGradient>
        <filter id="soft" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="9" />
        </filter>
        <filter id="blurSm" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
        <filter id="blurMd" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="18" />
        </filter>
        <linearGradient id="faceShade" x1="0" y1="0" x2="1" y2="0.4">
          <stop offset="55%" stopColor="#B4543F" stopOpacity="0" />
          <stop offset="100%" stopColor="#A94A38" stopOpacity="0.34" />
        </linearGradient>
        <linearGradient id="beardShade" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#9C8C88" stopOpacity="0.35" />
          <stop offset="35%" stopColor="#9C8C88" stopOpacity="0" />
          <stop offset="72%" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.55" />
        </linearGradient>
      </defs>

      {/* ground shadow */}
      <ellipse cx="300" cy="772" rx="220" ry="34" fill="url(#groundShadow)" />

      {/* coat */}
      <path
        d="M300 462C198 462 126 512 98 590c-20 56-28 126-32 210h468c-4-84-12-154-32-210-28-78-100-128-202-128Z"
        fill="url(#coat)"
      />
      <path
        d="M300 462c102 0 174 50 202 128 20 56 28 126 32 210h-96c-6-140-40-260-138-338Z"
        fill="url(#coatSide)"
      />

      {/* fur collar */}
      <path
        d="M300 486c-56 0-104 18-132 48-22 24-24 60-10 84 12 20 34 24 52 14 18-10 26-30 36-18 12 14 34 20 54 20s42-6 54-20c10-12 18 8 36 18 18 10 40 6 52-14 14-24 12-60-10-84-28-30-76-48-132-48Z"
        fill="url(#fur)"
      />
      <path
        d="M300 560c-40 0-72 8-96 22 26 14 60 22 96 22s70-8 96-22c-24-14-56-22-96-22Z"
        fill="#C9BFBA"
        opacity="0.35"
      />

      {/* ears */}
      <ellipse cx="198" cy="300" rx="25" ry="34" fill="#EFB094" />
      <ellipse cx="402" cy="300" rx="25" ry="34" fill="#EFB094" />
      <ellipse cx="199" cy="302" rx="12" ry="18" fill="#DE9077" opacity="0.75" />
      <ellipse cx="401" cy="302" rx="12" ry="18" fill="#DE9077" opacity="0.75" />

      {/* face */}
      <path
        d="M300 146c-60 0-100 50-100 130 0 76 44 146 100 146s100-70 100-146c0-80-40-130-100-130Z"
        fill="url(#skin)"
      />
      <path
        d="M300 146c-60 0-100 50-100 130 0 76 44 146 100 146s100-70 100-146c0-80-40-130-100-130Z"
        fill="url(#faceShade)"
      />
      <ellipse cx="300" cy="210" rx="76" ry="36" fill="#FFFFFF" opacity="0.16" />
      <ellipse cx="236" cy="330" rx="34" ry="24" fill="url(#blush)" />
      <ellipse cx="364" cy="330" rx="34" ry="24" fill="url(#blush)" />

      {/* eyes */}
      <ellipse cx="254" cy="298" rx="15" ry="13" fill="#42251C" />
      <ellipse cx="346" cy="298" rx="15" ry="13" fill="#42251C" />
      <circle cx="259" cy="293" r="5" fill="#FFFFFF" />
      <circle cx="351" cy="293" r="5" fill="#FFFFFF" />
      <circle cx="249" cy="303" r="2.2" fill="#FFFFFF" opacity="0.55" />
      <circle cx="341" cy="303" r="2.2" fill="#FFFFFF" opacity="0.55" />

      {/* brows */}
      <path
        d="M212 262c10-26 48-34 78-20 6 4 4 12-4 12-24-6-52-4-68 12-4 4-8 1-6-4Z"
        fill="#F7F2EF"
      />
      <path
        d="M388 262c-10-26-48-34-78-20-6 4-4 12 4 12 24-6 52-4 68 12 4 4 8 1 6-4Z"
        fill="#F7F2EF"
      />

      {/* beard */}
      <path
        d="M300 318c-76 0-118 52-120 130-2 76 44 148 120 204 76-56 122-128 120-204-2-78-44-130-120-130Z"
        fill="url(#furDeep)"
      />
      <path
        d="M300 318c-76 0-118 52-120 130-2 76 44 148 120 204 76-56 122-128 120-204-2-78-44-130-120-130Z"
        fill="url(#beardShade)"
      />
      <path
        d="M232 402c-6 44 6 92 34 132M268 392c-4 52 8 104 30 150M332 392c4 52-8 104-30 150M368 402c6 44-6 92-34 132"
        stroke="#D6CCC6"
        strokeWidth="7"
        strokeLinecap="round"
        fill="none"
        opacity="0.7"
      />
      <path
        d="M300 330c-58 0-92 40-94 100 22-34 52-52 94-52s72 18 94 52c-2-60-36-100-94-100Z"
        fill="#FFFFFF"
        opacity="0.75"
      />
      <circle cx="258" cy="622" r="20" fill="#FBF6F2" />
      <circle cx="300" cy="642" r="24" fill="#FFFFFF" />
      <circle cx="342" cy="622" r="20" fill="#FBF6F2" />

      {/* mouth */}
      <path d="M264 386c14 18 58 18 72 0-8 26-64 26-72 0Z" fill="#79191F" />
      <path d="M270 388c12 8 48 8 60 0-8 8-52 8-60 0Z" fill="#FFFFFF" opacity="0.9" />

      {/* moustache */}
      <path
        d="M300 356c-26-8-58 2-74 26 12 16 38 10 60-4 8-5 12-14 14-22Z"
        fill="url(#fur)"
      />
      <path
        d="M300 356c26-8 58 2 74 26-12 16-38 10-60-4-8-5-12-14-14-22Z"
        fill="url(#fur)"
      />
      <circle cx="222" cy="382" r="11" fill="#FBF7F4" />
      <circle cx="378" cy="382" r="11" fill="#FBF7F4" />

      {/* nose */}
      <ellipse cx="300" cy="368" rx="36" ry="11" fill="#B2645A" opacity="0.4" filter="url(#blurSm)" />
      <ellipse cx="300" cy="348" rx="33" ry="28" fill="url(#nose)" />
      <ellipse cx="289" cy="338" rx="11" ry="7" fill="#FFFFFF" opacity="0.55" />

      {/* glasses */}
      <g fill="rgba(255,255,255,0.10)" stroke="#3F2C22" strokeWidth="4.5">
        <circle cx="252" cy="296" r="43" />
        <circle cx="348" cy="296" r="43" />
        <path d="M295 290c3-5 7-5 10 0" fill="none" strokeLinecap="round" />
        <path d="M209 292l-14-6" fill="none" strokeLinecap="round" />
        <path d="M391 292l14-6" fill="none" strokeLinecap="round" />
      </g>
      <path d="M226 274c8-10 24-14 36-10" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" fill="none" opacity="0.6" />
      <path d="M322 274c8-10 24-14 36-10" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" fill="none" opacity="0.6" />

      {/* hat */}
      <path
        d="M188 216c-8-64 22-118 82-136 54-16 104 4 128 46 8 16 12 40 10 62-2 16-14 26-30 26l-166 2Z"
        fill="url(#hat)"
      />
      <path
        d="M300 96c-38 14-64 42-72 78 24-22 56-34 92-32 26 1 46 8 60 18-14-34-42-56-80-64Z"
        fill="#FFFFFF"
        opacity="0.16"
      />
      <path
        d="M196 214c-24-6-40-22-44-44 16 12 34 18 52 20Z"
        fill="#C31F2B"
      />
      <path
        d="M182 226c0-28 48-42 118-42s118 14 118 42c0 26-48 38-118 38s-118-12-118-38Z"
        fill="url(#fur)"
      />
      <path
        d="M196 244c24 8 60 12 104 12s80-4 104-12c-24 16-60 22-104 22s-80-6-104-22Z"
        fill="#CBC0BB"
        opacity="0.5"
      />
      <path
        d="M192 250c26 18 66 26 108 26s82-8 108-26c-6 22-52 36-108 36s-102-14-108-36Z"
        fill="#A6553F"
        opacity="0.3"
        filter="url(#blurSm)"
      />
      <circle cx="160" cy="226" r="34" fill="url(#fur)" />
      <circle cx="150" cy="214" r="14" fill="#FFFFFF" opacity="0.9" />
    </svg>
  )
}
