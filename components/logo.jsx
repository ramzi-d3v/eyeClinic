// St. Thomas UHC Eye Clinic mark. Redrawn as SVG rather than a raster so it
// stays crisp at every size and adapts to the theme: the brand blue is fixed,
// but the pupil and the "EYE CLINIC" wordmark use currentColor so they stay
// legible in both light and dark mode (the original artwork is black there,
// which would disappear on our dark background).
const BRAND_BLUE = "#1D4ED8";

const EyeMark = () => (
	<>
		{/* outer crescent, carrying the sharp outer corner of the eye */}
		<path
			d="M2 20C10 8 20 2 32 2C22 8 16 13 16 20C16 27 22 32 32 38C20 38 10 32 2 20Z"
			fill={BRAND_BLUE}
		/>
		{/* concentric arcs stepping in toward the pupil */}
		<path
			d="M34 6A14 14 0 1 0 34 34"
			fill="none"
			stroke={BRAND_BLUE}
			strokeLinecap="round"
			strokeWidth="2.5"
		/>
		<path
			d="M36 13A7 7 0 1 0 36 27"
			fill="none"
			stroke={BRAND_BLUE}
			strokeLinecap="round"
			strokeWidth="2"
		/>
		<circle cx="38" cy="20" fill="currentColor" r="4" />
	</>
);

export const LogoIcon = (props) => (
	<svg
        fill="none"
        viewBox="0 0 56 40"
        xmlns="http://www.w3.org/2000/svg"
        {...props}>
		<EyeMark />
	</svg>
);

export const Logo = (props) => (
	<svg
        fill="none"
        viewBox="0 0 210 44"
        xmlns="http://www.w3.org/2000/svg"
        {...props}>
		<g transform="translate(0 2)">
			<EyeMark />
		</g>
		<text
            fill={BRAND_BLUE}
            fontFamily="inherit"
            fontSize="14.5"
            fontWeight="600"
            letterSpacing="0.3"
            x="64"
            y="20">
			ST.THOMAS UHC
		</text>
		<text
            fill="currentColor"
            fontFamily="inherit"
            fontSize="21"
            fontWeight="600"
            letterSpacing="0.2"
            x="64"
            y="39">
			EYE CLINIC
		</text>
	</svg>
);