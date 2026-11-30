import React from "react";
import { TournamentPlayer } from "./TournamentData";

interface tournamentProps {
  sortedPlayers: TournamentPlayer[];
}
function TopScorers({ sortedPlayers }: tournamentProps) {
  const topThreePlayers = sortedPlayers.slice(0, 3);
  return (
    <div className=" w-[99%] mx-auto h-[320px] overflow-hidden border border-[#18191B] rounded-xl relative">
      <span className=" absolute top-0 left-1/2 -translate-x-1/2">
        <svg width="390" height="170" viewBox="0 0 390 170" fill="none" xmlns="http://www.w3.org/2000/svg">
          <g clip-path="url(#clip0_635_110681)">
            <mask id="mask0_635_110681" style={{ maskType: "alpha" }} maskUnits="userSpaceOnUse" x="-38" y="-1" width="466" height="171">
              <path
                d="M-36.1504 24.6365V145.361C-36.1504 157.947 -25.947 168.151 -13.3605 168.151H403.016C415.602 168.151 425.806 157.947 425.806 145.361V24.6365C425.806 12.05 415.602 1.84668 403.016 1.84668H-13.3605C-25.947 1.84668 -36.1504 12.05 -36.1504 24.6365Z"
                fill="#0A090F"
                stroke-width="3.69565"
                stroke="url(#paint0_linear_635_110681)"
              />
            </mask>
            <g mask="url(#mask0_635_110681)">
              <path
                d="M245.488 64.9872C246.721 68.5792 248.232 70.0832 249.187 70.273C250.038 70.4482 251.858 69.7473 254.222 67.192C255.792 64.6659 257.348 62.0083 258.919 59.3071C262.729 52.5377 266.94 45.9993 271.529 39.726C309.577 -9.92003 360.513 -36.2323 422.912 -38.408C434.23 -38.8022 437.694 -42.3358 437.723 -53.55V-56.4703C437.753 -69.4952 437.782 -82.9581 437.694 -96.1873C437.651 -101.604 436.329 -105.605 434.142 -107.693C431.954 -109.781 428.359 -110.76 423.441 -110.599C350.075 -108.117 287.953 -81.9214 238.354 -32.582C231.416 -25.6803 224.732 -18.3306 218.303 -10.5333C214.926 -6.44482 214.735 -4.21077 217.348 0.374214C228.769 20.9746 238.19 42.61 245.488 64.9872Z"
                fill="white"
                fill-opacity="0.05"
              />
              <path
                d="M131.051 -56.237L134.735 -53.2145C142.405 -47.1738 149.759 -40.7455 156.768 -33.9547C206.177 17.2099 232.203 78.7564 234.156 148.976C234.288 154.394 233.319 158.102 231.131 160.337L231.044 160.424C228.812 162.644 225.01 163.739 219.432 163.769L219.036 163.782C204.592 163.841 189.59 163.871 174.999 163.782C166.06 163.651 161.935 159.548 161.656 150.51C160.129 92.482 136.966 43.9165 92.8266 6.11254C82.0295 -2.91241 70.287 -10.7549 57.8024 -17.2794C53.0024 -19.8639 52.1951 -21.4556 52.3566 -23.5437C52.5181 -25.6317 53.5308 -26.0844 58.4483 -27.7344C81.4559 -35.3584 103.726 -45.0298 124.989 -56.6313C127.895 -58.2375 128.966 -57.9309 131.051 -56.237Z"
                fill="white"
                fill-opacity="0.05"
              />
              <path
                d="M289.611 163.958C284.933 163.939 280.251 163.935 275.562 163.944C273.87 164.016 272.181 163.737 270.602 163.126C269.022 162.517 267.588 161.587 266.389 160.395C264.187 158.03 263.188 154.817 263.277 149.853C263.277 108.968 280.979 68.1707 311.292 38.0181C341.676 7.79238 382.602 -9.55457 423.615 -9.46695C433.788 -9.48153 437.605 -5.68506 437.662 4.50696C437.795 19.9119 437.766 35.0685 437.619 49.5535C437.471 58.4605 433.95 62.1986 424.878 62.7244C373.266 65.7031 339.152 99.6668 335.805 151.327C335.262 160.016 331.52 163.798 323.211 163.856C312.128 163.988 300.767 164.045 289.611 163.958Z"
                fill="white"
                fill-opacity="0.05"
              />
              <path
                d="M-26.7793 -9.51063C9.99141 -8.35707 42.5494 3.2952 69.9257 25.0665C110.264 57.1611 131.357 99.55 132.635 151.08C132.931 152.799 132.817 154.564 132.3 156.231C131.782 157.899 130.877 159.42 129.657 160.674C128.436 161.927 126.937 162.877 125.278 163.445C123.62 164.013 121.851 164.184 120.112 163.944C103.629 164.163 87.5994 164.163 72.4211 163.929C64.3036 163.798 60.3257 159.987 60.2669 152.219C60.0585 128.427 50.439 105.675 33.4908 88.8874C16.5428 72.0995 -6.37011 62.6267 -30.2876 62.5199C-39.4767 62.5199 -41.5463 56.1974 -41.605 50.9408C-41.7877 41.174 -41.7839 31.2745 -41.7802 21.4968V21.4909L-41.7801 21.4873L-41.7801 21.4798C-41.779 18.6918 -41.778 15.9137 -41.7812 13.1513L-41.7225 1.73275C-41.7453 0.225584 -41.4591 -1.2703 -40.8811 -2.66369C-40.3031 -4.05704 -39.4456 -5.31858 -38.361 -6.37121C-35.7482 -8.82431 -32.4014 -9.75884 -26.7793 -9.51063Z"
                fill="white"
                fill-opacity="0.05"
              />
              <path
                d="M22.249 156.074C31.5702 144.144 29.3829 124.184 17.2141 110.648C5.39749 97.4917 -8.4888 92.4686 -25.1934 95.3013L-25.575 95.3598L-26.0742 95.5934C-40.4889 102.018 -44.3935 112.648 -45.1568 120.416C-46.4926 134.303 -38.6686 150.116 -26.1181 158.892C-8.2832 171.376 11.1371 170.253 22.249 156.074Z"
                fill="white"
                fill-opacity="0.05"
              />
              <path
                d="M378.551 110.649C390.456 98.8069 402.816 93.4626 415.249 94.587C422.027 95.1428 428.375 98.1134 433.126 102.953C437.879 107.792 440.715 114.175 441.114 120.928C441.259 127.069 440.146 133.175 437.839 138.872C435.533 144.57 432.083 149.74 427.701 154.067C423.318 158.393 418.095 161.786 412.351 164.036C406.605 166.288 400.459 167.35 394.287 167.158C387.505 166.724 381.112 163.849 376.306 159.068C371.5 154.287 368.609 147.928 368.174 141.181C367.659 135.652 368.317 130.079 370.104 124.819C371.893 119.56 374.769 114.732 378.551 110.649Z"
                fill="white"
                fill-opacity="0.05"
              />
            </g>
          </g>
          <defs>
            <linearGradient id="paint0_linear_635_110681" x1="378.948" y1="87.0695" x2="-19.4867" y2="76.2972" gradientUnits="userSpaceOnUse">
              <stop stop-color="#D95DB0" />
              <stop offset="1" stop-color="#3344DC" />
            </linearGradient>
            <clipPath id="clip0_635_110681">
              <rect width="170" height="465.652" fill="white" transform="matrix(0 1 1 0 -38 0)" />
            </clipPath>
          </defs>
        </svg>
      </span>

      <div className="flex max-w-[340px] h-[320px] w-full mx-auto absolute top-0 left-1/2 -translate-x-1/2">
        {/* scorers  */}
        <span className="absolute left-5 bottom-32 z-10 flex flex-col items-center">
          <img src="/male.png" alt="" className=" w-[64px] h-[64px] rounded-full object-cover border-[2px] border-[var(--primary)]" />
          <span className=" text-white text-[12px]">{topThreePlayers[1]?.playerName.slice(0, 10) ?? "--"}</span>
          <span className=" text-[var(--muted)] text-[10px]">{topThreePlayers[1]?.goals ?? 0} goals</span>
        </span>

        <span className="absolute left-1/2 -translate-x-1/2 bottom-40 z-20 flex flex-col items-center">
          <img src="/male.png" alt="" className=" w-[64px] h-[64px] rounded-full object-cover border-[2px] border-[var(--primary)]" />
          <span className=" text-white text-[12px]">{topThreePlayers[0]?.playerName.slice(0, 10) ?? "--"}</span>
          <span className=" text-[var(--muted)] text-[10px]">{topThreePlayers[0]?.goals ?? 0} oals</span>

          {/* svg's  */}

          {/* top right  */}
          <span className="absolute -right-[50%] -translate-x-1/2 -top-2 pr-3">
            <svg width="8" height="8" viewBox="0 0 8 8" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path
                opacity="0.8"
                d="M4 0L4.30783 1.36661C4.56897 2.5258 5.47417 3.43103 6.63337 3.69215L8 4L6.63337 4.30785C5.47417 4.56897 4.56897 5.47417 4.30783 6.63337L4 8L3.69217 6.63337C3.43103 5.47417 2.52583 4.56897 1.36663 4.30785L0 4L1.36663 3.69215C2.52577 3.43103 3.43103 2.5258 3.69217 1.36662L4 0Z"
                fill="#E85901"
              />
            </svg>
          </span>
          {/* bottom left  */}
          <span className="absolute -left-[10%] -translate-x-1/2 top-15 pr-3">
            <svg width="8" height="8" viewBox="0 0 8 8" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path
                opacity="0.8"
                d="M4 0L4.30783 1.36661C4.56897 2.5258 5.47417 3.43103 6.63337 3.69215L8 4L6.63337 4.30785C5.47417 4.56897 4.56897 5.47417 4.30783 6.63337L4 8L3.69217 6.63337C3.43103 5.47417 2.52583 4.56897 1.36663 4.30785L0 4L1.36663 3.69215C2.52577 3.43103 3.43103 2.5258 3.69217 1.36662L4 0Z"
                fill="#E85901"
              />
            </svg>
          </span>

          {/* top left  */}
          <span className="absolute -left-[5%] -translate-x-1/2 top-2 pr-3">
            <svg width="4" height="4" viewBox="0 0 4 4" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path
                opacity="0.8"
                d="M2 0L2.15391 0.683306C2.28449 1.2629 2.73709 1.71552 3.31669 1.84608L4 2L3.31669 2.15392C2.73709 2.28448 2.28449 2.73709 2.15391 3.31669L2 4L1.84609 3.31669C1.71551 2.73709 1.26291 2.28448 0.683314 2.15392L0 2L0.683314 1.84608C1.26289 1.71552 1.71551 1.2629 1.84609 0.683309L2 0Z"
                fill="#E85901"
              />
            </svg>
          </span>
          {/* bottom right  */}
          <span className="absolute -right-[40%] -translate-x-1/2 top-10 pr-3">
            <svg width="4" height="4" viewBox="0 0 4 4" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path
                opacity="0.8"
                d="M2 0L2.15391 0.683306C2.28449 1.2629 2.73709 1.71552 3.31669 1.84608L4 2L3.31669 2.15392C2.73709 2.28448 2.28449 2.73709 2.15391 3.31669L2 4L1.84609 3.31669C1.71551 2.73709 1.26291 2.28448 0.683314 2.15392L0 2L0.683314 1.84608C1.26289 1.71552 1.71551 1.2629 1.84609 0.683309L2 0Z"
                fill="#E85901"
              />
            </svg>
          </span>
        </span>

        <span className="absolute right-5 bottom-27 z-10 flex flex-col items-center">
          <img src="/male.png" alt="" className=" w-[64px] h-[64px] rounded-full object-cover border-[2px] border-[var(--primary)]" />
          <span className=" text-white text-[12px]">{topThreePlayers[2]?.playerName.slice(0, 10) ?? "--"}</span>
          <span className=" text-[var(--muted)] text-[10px]">{topThreePlayers[2]?.goals ?? 0} goals</span>
        </span>

        {/* svg's  */}
        <span className=" absolute left-0 bottom-0 z-10">
          <svg width="114" height="128" viewBox="0 0 114 128" fill="none" xmlns="http://www.w3.org/2000/svg">
            <g filter="url(#filter0_i_635_110709)">
              <rect width="114" height="311" transform="translate(0 13)" fill="#E85901" />
              <path
                d="M49.0553 61V57.868C50.6633 56.596 52.1993 55.324 53.6633 54.052C55.1273 52.78 56.4473 51.52 57.6233 50.272C58.7993 49.024 59.7233 47.8 60.3953 46.6C61.0673 45.4 61.4033 44.248 61.4033 43.144C61.4033 42.424 61.2713 41.752 61.0073 41.128C60.7433 40.504 60.3233 40 59.7473 39.616C59.1953 39.232 58.4513 39.04 57.5153 39.04C56.6033 39.04 55.8233 39.244 55.1753 39.652C54.5513 40.06 54.0833 40.612 53.7713 41.308C53.4593 41.98 53.3033 42.748 53.3033 43.612H49.1273C49.1753 41.788 49.5713 40.264 50.3153 39.04C51.0593 37.816 52.0673 36.904 53.3393 36.304C54.6113 35.68 56.0393 35.368 57.6233 35.368C59.3273 35.368 60.7793 35.68 61.9793 36.304C63.1793 36.928 64.1033 37.804 64.7513 38.932C65.3993 40.06 65.7233 41.392 65.7233 42.928C65.7233 44.056 65.5073 45.172 65.0753 46.276C64.6673 47.356 64.0913 48.412 63.3473 49.444C62.6033 50.452 61.7633 51.436 60.8273 52.396C59.9153 53.332 58.9673 54.232 57.9833 55.096C56.9993 55.936 56.0513 56.716 55.1393 57.436H66.4073V61H49.0553Z"
                fill="url(#paint0_linear_635_110709)"
              />
            </g>
            <g filter="url(#filter1_i_635_110709)">
              <path d="M15.96 1H114V13H0L15.96 1Z" fill="#E85901" />
            </g>
            <g filter="url(#filter2_f_635_110709)">
              <ellipse cx="57" cy="7" rx="29" ry="3" fill="black" fill-opacity="0.2" />
            </g>
            <defs>
              <filter id="filter0_i_635_110709" x="0" y="13" width="114" height="311" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
                <feFlood flood-opacity="0" result="BackgroundImageFix" />
                <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
                <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha" />
                <feMorphology radius="10" operator="erode" in="SourceAlpha" result="effect1_innerShadow_635_110709" />
                <feOffset />
                <feGaussianBlur stdDeviation="30" />
                <feComposite in2="hardAlpha" operator="arithmetic" k2="-1" k3="1" />
                <feColorMatrix type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.2 0" />
                <feBlend mode="normal" in2="shape" result="effect1_innerShadow_635_110709" />
              </filter>
              <filter id="filter1_i_635_110709" x="0" y="1" width="114" height="22" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
                <feFlood flood-opacity="0" result="BackgroundImageFix" />
                <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
                <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha" />
                <feOffset dy="10" />
                <feGaussianBlur stdDeviation="30" />
                <feComposite in2="hardAlpha" operator="arithmetic" k2="-1" k3="1" />
                <feColorMatrix type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.3 0" />
                <feBlend mode="normal" in2="shape" result="effect1_innerShadow_635_110709" />
              </filter>
              <filter id="filter2_f_635_110709" x="24" y="0" width="66" height="14" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
                <feFlood flood-opacity="0" result="BackgroundImageFix" />
                <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
                <feGaussianBlur stdDeviation="2" result="effect1_foregroundBlur_635_110709" />
              </filter>
              <linearGradient id="paint0_linear_635_110709" x1="57.5" y1="31" x2="57.5" y2="67" gradientUnits="userSpaceOnUse">
                <stop offset="0.452705" stop-color="white" />
                <stop offset="1" stop-color="white" stop-opacity="0.2" />
              </linearGradient>
            </defs>
          </svg>
        </span>

        <span className=" absolute left-1/2 -translate-x-1/2 bottom-0 z-20">
          <svg width="114" height="152" viewBox="0 0 114 152" fill="none" xmlns="http://www.w3.org/2000/svg">
            <g filter="url(#filter0_i_635_110699)">
              <rect width="114" height="367" transform="translate(0 13)" fill="#E85901" />
              <path d="M56.8222 67V46.732L52.3582 47.884V44.536L58.5502 41.8H61.2502V67H56.8222Z" fill="url(#paint0_linear_635_110699)" />
            </g>
            <g filter="url(#filter1_i_635_110699)">
              <path d="M15.96 1H98.0401L114 13H0L15.96 1Z" fill="#E85901" />
            </g>
            <g filter="url(#filter2_f_635_110699)">
              <ellipse cx="57" cy="7" rx="29" ry="3" fill="black" fill-opacity="0.2" />
            </g>
            <defs>
              <filter id="filter0_i_635_110699" x="0" y="13" width="114" height="367" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
                <feFlood flood-opacity="0" result="BackgroundImageFix" />
                <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
                <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha" />
                <feMorphology radius="10" operator="erode" in="SourceAlpha" result="effect1_innerShadow_635_110699" />
                <feOffset />
                <feGaussianBlur stdDeviation="30" />
                <feComposite in2="hardAlpha" operator="arithmetic" k2="-1" k3="1" />
                <feColorMatrix type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.2 0" />
                <feBlend mode="normal" in2="shape" result="effect1_innerShadow_635_110699" />
              </filter>
              <filter id="filter1_i_635_110699" x="0" y="1" width="114" height="22" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
                <feFlood flood-opacity="0" result="BackgroundImageFix" />
                <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
                <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha" />
                <feOffset dy="10" />
                <feGaussianBlur stdDeviation="30" />
                <feComposite in2="hardAlpha" operator="arithmetic" k2="-1" k3="1" />
                <feColorMatrix type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.3 0" />
                <feBlend mode="normal" in2="shape" result="effect1_innerShadow_635_110699" />
              </filter>
              <filter id="filter2_f_635_110699" x="24" y="0" width="66" height="14" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
                <feFlood flood-opacity="0" result="BackgroundImageFix" />
                <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
                <feGaussianBlur stdDeviation="2" result="effect1_foregroundBlur_635_110699" />
              </filter>
              <linearGradient id="paint0_linear_635_110699" x1="57.5" y1="37" x2="57.5" y2="73" gradientUnits="userSpaceOnUse">
                <stop offset="0.452705" stop-color="white" />
                <stop offset="1" stop-color="white" stop-opacity="0.2" />
              </linearGradient>
            </defs>
          </svg>
        </span>

        <span className=" absolute right-0 bottom-0 z-10">
          <svg width="114" height="104" viewBox="0 0 114 104" fill="none" xmlns="http://www.w3.org/2000/svg">
            <g filter="url(#filter0_i_635_110704)">
              <rect width="114" height="255" transform="translate(0 13)" fill="#E85901" />
              <path
                d="M56.9526 55.432C55.3206 55.432 53.8326 55.144 52.4886 54.568C51.1446 53.968 50.0646 53.068 49.2486 51.868C48.4566 50.644 48.0366 49.108 47.9886 47.26H52.2366C52.2606 48.1 52.4526 48.868 52.8126 49.564C53.1966 50.236 53.7366 50.776 54.4326 51.184C55.1286 51.568 55.9686 51.76 56.9526 51.76C57.8886 51.76 58.6806 51.58 59.3286 51.22C60.0006 50.86 60.5046 50.368 60.8406 49.744C61.1766 49.12 61.3446 48.424 61.3446 47.656C61.3446 46.72 61.1166 45.952 60.6606 45.352C60.2046 44.728 59.5806 44.26 58.7886 43.948C57.9966 43.636 57.0966 43.48 56.0886 43.48H54.2166V39.916H56.0886C57.4086 39.916 58.4886 39.616 59.3286 39.016C60.1686 38.392 60.5886 37.492 60.5886 36.316C60.5886 35.332 60.2646 34.54 59.6166 33.94C58.9926 33.34 58.0926 33.04 56.9166 33.04C55.6926 33.04 54.7206 33.4 54.0006 34.12C53.3046 34.84 52.9206 35.728 52.8486 36.784H48.6006C48.6726 35.272 49.0566 33.964 49.7526 32.86C50.4726 31.732 51.4446 30.868 52.6686 30.268C53.8926 29.668 55.3206 29.368 56.9526 29.368C58.6566 29.368 60.0966 29.668 61.2726 30.268C62.4486 30.868 63.3366 31.672 63.9366 32.68C64.5606 33.688 64.8726 34.792 64.8726 35.992C64.8726 36.928 64.6926 37.78 64.3326 38.548C63.9726 39.316 63.4806 39.964 62.8566 40.492C62.2566 40.996 61.5486 41.368 60.7326 41.608C61.6686 41.8 62.4966 42.172 63.2166 42.724C63.9606 43.276 64.5366 43.984 64.9446 44.848C65.3766 45.688 65.5926 46.672 65.5926 47.8C65.5926 49.168 65.2566 50.44 64.5846 51.616C63.9366 52.768 62.9646 53.692 61.6686 54.388C60.3966 55.084 58.8246 55.432 56.9526 55.432Z"
                fill="url(#paint0_linear_635_110704)"
              />
            </g>
            <g filter="url(#filter1_i_635_110704)">
              <path d="M0 1H98.0401L114 13H0V1Z" fill="#E85901" />
            </g>
            <g filter="url(#filter2_f_635_110704)">
              <ellipse cx="57" cy="7" rx="29" ry="3" fill="black" fill-opacity="0.2" />
            </g>
            <defs>
              <filter id="filter0_i_635_110704" x="0" y="13" width="114" height="255" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
                <feFlood flood-opacity="0" result="BackgroundImageFix" />
                <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
                <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha" />
                <feMorphology radius="10" operator="erode" in="SourceAlpha" result="effect1_innerShadow_635_110704" />
                <feOffset />
                <feGaussianBlur stdDeviation="30" />
                <feComposite in2="hardAlpha" operator="arithmetic" k2="-1" k3="1" />
                <feColorMatrix type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.2 0" />
                <feBlend mode="normal" in2="shape" result="effect1_innerShadow_635_110704" />
              </filter>
              <filter id="filter1_i_635_110704" x="0" y="1" width="114" height="22" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
                <feFlood flood-opacity="0" result="BackgroundImageFix" />
                <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
                <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha" />
                <feOffset dy="10" />
                <feGaussianBlur stdDeviation="30" />
                <feComposite in2="hardAlpha" operator="arithmetic" k2="-1" k3="1" />
                <feColorMatrix type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.3 0" />
                <feBlend mode="normal" in2="shape" result="effect1_innerShadow_635_110704" />
              </filter>
              <filter id="filter2_f_635_110704" x="24" y="0" width="66" height="14" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
                <feFlood flood-opacity="0" result="BackgroundImageFix" />
                <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
                <feGaussianBlur stdDeviation="2" result="effect1_foregroundBlur_635_110704" />
              </filter>
              <linearGradient id="paint0_linear_635_110704" x1="57" y1="25" x2="57" y2="61" gradientUnits="userSpaceOnUse">
                <stop offset="0.452705" stop-color="white" />
                <stop offset="1" stop-color="white" stop-opacity="0.2" />
              </linearGradient>
            </defs>
          </svg>
        </span>
      </div>
    </div>
  );
}

export default TopScorers;
