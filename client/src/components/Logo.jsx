export default function Logo({ compact = false, darkBg = false }) {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <svg
        width="36"
        height="36"
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="FairSplit Ride F-R Monogram"
      >
        <rect width="36" height="36" rx="8" fill={darkBg ? '#FACC15' : '#111827'} />
        {/* Stylized F */}
        <path
          d="M8 10H17.5V13H11.5V16.5H16.2V19.5H11.5V26H8V10Z"
          fill={darkBg ? '#111827' : '#FACC15'}
        />
        {/* Stylized R with split route diagonal */}
        <path
          d="M19.5 10H24.8C27.2 10 28.6 11.4 28.6 13.7C28.6 15.5 27.6 16.8 25.9 17.3L29 26H25.3L22.7 18H22.6V26H19.5V10ZM22.6 12.8V15.4H24.4C25.2 15.4 25.6 14.9 25.6 14.1C25.6 13.3 25.2 12.8 24.4 12.8H22.6Z"
          fill={darkBg ? '#111827' : '#FFFFFF'}
        />
        {/* Split path accent bar */}
        <rect x="8" y="28.5" width="20.5" height="2" rx="1" fill={darkBg ? '#111827' : '#FACC15'} />
      </svg>
      {!compact && (
        <div className="leading-tight">
          <span className={`font-display text-lg font-extrabold tracking-tight ${darkBg ? 'text-white' : 'text-neutral-900'}`}>
            FairSplit
          </span>
          <span className="ml-1 font-display text-lg font-bold text-yellow-500">Ride</span>
        </div>
      )}
    </div>
  );
}
