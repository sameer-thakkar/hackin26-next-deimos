import * as React from 'react';

const CloudSVG = ({
	height = 108,
	width = 375,
	...restProps
}: JSX.IntrinsicAttributes & React.SVGProps<SVGSVGElement>) => (
	<svg
		width={width}
		height={height}
		viewBox='0 0 375 108'
		fill='none'
		xmlns='http://www.w3.org/2000/svg'
		{...restProps}
	>
		<g filter='url(#filter0_d_889_6950)'>
			<ellipse
				cx={38.0973}
				cy={65.9777}
				rx={38.0973}
				ry={65.9777}
				transform='matrix(0.928146 0.372216 -0.701305 0.712861 18.5415 24.2168)'
				fill='white'
			/>
			<ellipse
				cx={38.0973}
				cy={65.9777}
				rx={38.0973}
				ry={65.9777}
				transform='matrix(0.928146 0.372216 -0.701305 0.712861 96.5146 35)'
				fill='white'
			/>
			<ellipse
				cx={38.0973}
				cy={65.9777}
				rx={38.0973}
				ry={65.9777}
				transform='matrix(0.928146 0.372216 -0.701305 0.712861 147.485 55.5742)'
				fill='white'
			/>
			<ellipse
				cx={43.1055}
				cy={71.0505}
				rx={43.1055}
				ry={71.0505}
				transform='matrix(0.928146 0.372216 -0.701305 0.712861 342.634 24.209)'
				fill='white'
			/>
			<ellipse
				cx={23.5447}
				cy={30.1558}
				rx={23.5447}
				ry={30.1558}
				transform='matrix(0.928146 0.372216 -0.701305 0.712861 393.425 65.043)'
				fill='white'
			/>
			<ellipse
				cx={59.8462}
				cy={60.264}
				rx={59.8462}
				ry={60.264}
				transform='matrix(0.99712 0.0758368 -0.183411 0.983036 189.652 40.9229)'
				fill='white'
			/>
			<ellipse
				cx={3.55907}
				cy={4.43099}
				rx={3.55907}
				ry={4.43099}
				transform='matrix(0.998581 0.0532543 -0.0606672 0.998158 280.98 40.7812)'
				fill='white'
			/>
			<ellipse
				cx={5.67258}
				cy={10.0808}
				rx={5.67258}
				ry={10.0808}
				transform='matrix(0.712175 0.702002 -0.74694 0.664892 304.417 38.8574)'
				fill='white'
			/>
		</g>
		<defs>
			<filter
				id='filter0_d_889_6950'
				x={-80.6069}
				y={0.292969}
				width={535.147}
				height={189.632}
				filterUnits='userSpaceOnUse'
				colorInterpolationFilters='sRGB'
			>
				<feFlood floodOpacity={0} result='BackgroundImageFix' />
				<feColorMatrix
					in='SourceAlpha'
					type='matrix'
					values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0'
					result='hardAlpha'
				/>
				<feOffset dy={-6} />
				<feGaussianBlur stdDeviation={15} />
				<feComposite in2='hardAlpha' operator='out' />
				<feColorMatrix
					type='matrix'
					values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.15 0'
				/>
				<feBlend
					mode='normal'
					in2='BackgroundImageFix'
					result='effect1_dropShadow_889_6950'
				/>
				<feBlend
					mode='normal'
					in='SourceGraphic'
					in2='effect1_dropShadow_889_6950'
					result='shape'
				/>
			</filter>
		</defs>
	</svg>
);

export { CloudSVG };
