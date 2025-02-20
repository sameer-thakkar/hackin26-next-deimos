import type { SVGProps } from 'react';

export const Crown = (props: SVGProps<SVGSVGElement>) => (
	<svg
		xmlns='http://www.w3.org/2000/svg'
		width={24}
		height={21}
		fill='none'
		{...props}
	>
		<path
			fill='#444'
			fillRule='evenodd'
			d='M7.506 8.527a1.18 1.18 0 1 0-1.674 1.07l-2.205 4.242 4.832 1.13 3.143-3.651L7.351 9.11c.094-.175.155-.372.155-.583ZM16.497 7.802c.128-.163.22-.36.247-.583a1.18 1.18 0 0 0-2.343-.288c-.058.472.172.908.55 1.144l-2.71 3.94 4.592.297 3.074-2.024-3.41-2.486Z'
			clipRule='evenodd'
		/>
		<path
			fill='url(#a)'
			fillRule='evenodd'
			d='m20.025 7.706-.145-1.171a1.098 1.098 0 0 0-.86-.411 1.11 1.11 0 0 0-.558 2.071l-1.425 2.246-4.64-2.724c.14-.216.225-.469.233-.744a1.458 1.458 0 0 0-2.912-.075c-.014.589.322 1.1.819 1.344l-2.61 4.776-4.457-2.021a1.108 1.108 0 0 0-2.063-.511v.002l.567 1.603 2.668 7.586 16.288-4.63-.905-7.34Z'
			clipRule='evenodd'
		/>
		<g filter='url(#b)'>
			<path
				fill='#fff'
				d='M13.082 13.988c.678-.203.967-1.246.644-2.33-.323-1.085-1.135-1.8-1.814-1.598-.68.202-.968 1.245-.645 2.33.323 1.084 1.136 1.8 1.815 1.598Z'
			/>
		</g>
		<g filter='url(#c)'>
			<path
				fill='#fff'
				d='M5.668 16.46c.514-.222.644-1.066.291-1.886-.353-.82-1.056-1.304-1.57-1.083-.514.222-.645 1.066-.291 1.886.353.82 1.056 1.304 1.57 1.082Z'
			/>
		</g>
		<g filter='url(#d)'>
			<path
				fill='#fff'
				d='M19.073 13.095c.48-.063.79-.734.69-1.498-.1-.765-.57-1.335-1.05-1.272-.48.062-.79.733-.69 1.498.099.764.57 1.334 1.05 1.272Z'
			/>
		</g>
		<path
			fill='url(#e)'
			fillRule='evenodd'
			d='m9.948 3.02-.236-.992c-.108-.453.125-.891.494-.944.37-.05.71.308.733.769l.053 1.016c.016.333-.172.617-.439.655-.266.04-.527-.177-.605-.505Z'
			clipRule='evenodd'
		/>
		<path
			fill='url(#f)'
			fillRule='evenodd'
			d='m12.764 3.241.3-.733c.136-.336.483-.508.742-.375.255.136.31.517.116.82l-.428.666c-.141.219-.388.313-.574.216-.19-.097-.256-.352-.156-.594Z'
			clipRule='evenodd'
		/>
		<path
			fill='url(#g)'
			fillRule='evenodd'
			d='m7.87 4.533-.607-.509c-.278-.23-.339-.616-.13-.819.205-.202.588-.139.816.136l.505.611c.167.2.18.464.03.614-.15.15-.413.136-.613-.033Z'
			clipRule='evenodd'
		/>
		<path
			fill='#444'
			d='M13.182 18.767c4.5-1.277 7.965-2.956 7.74-3.75-.226-.793-4.056-.401-8.555.876-4.5 1.276-7.965 2.955-7.74 3.749.226.793 4.056.402 8.555-.875Z'
		/>
		<defs>
			<linearGradient
				id='a'
				x1={0.585}
				x2={18.276}
				y1={2.398}
				y2={0.597}
				gradientUnits='userSpaceOnUse'
			>
				<stop stopColor='#DCF46B' />
				<stop offset={1} stopColor='#4498EE' />
			</linearGradient>
			<linearGradient
				id='e'
				x1={5.119}
				x2={13.872}
				y1={-0.168}
				y2={1.786}
				gradientUnits='userSpaceOnUse'
			>
				<stop stopColor='#DCF46B' />
				<stop offset={1} stopColor='#4498EE' />
			</linearGradient>
			<linearGradient
				id='f'
				x1={8.107}
				x2={16.576}
				y1={1.179}
				y2={3.799}
				gradientUnits='userSpaceOnUse'
			>
				<stop stopColor='#DCF46B' />
				<stop offset={1} stopColor='#4498EE' />
			</linearGradient>
			<linearGradient
				id='g'
				x1={1.49}
				x2={10.947}
				y1={2.28}
				y2={6.228}
				gradientUnits='userSpaceOnUse'
			>
				<stop stopColor='#DCF46B' />
				<stop offset={1} stopColor='#4498EE' />
			</linearGradient>
			<filter
				id='b'
				width={9.388}
				height={10.66}
				x={7.803}
				y={7.804}
				colorInterpolationFilters='sRGB'
				filterUnits='userSpaceOnUse'
			>
				<feFlood floodOpacity={0} result='BackgroundImageFix' />
				<feColorMatrix
					in='SourceAlpha'
					result='hardAlpha'
					values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0'
				/>
				<feOffset dy={1.111} />
				<feGaussianBlur stdDeviation={1.666} />
				<feComposite in2='hardAlpha' operator='out' />
				<feColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.04 0' />
				<feBlend
					in2='BackgroundImageFix'
					result='effect1_dropShadow_857_4403'
				/>
				<feBlend
					in='SourceGraphic'
					in2='effect1_dropShadow_857_4403'
					result='shape'
				/>
			</filter>
			<filter
				id='c'
				width={8.923}
				height={9.74}
				x={0.567}
				y={11.216}
				colorInterpolationFilters='sRGB'
				filterUnits='userSpaceOnUse'
			>
				<feFlood floodOpacity={0} result='BackgroundImageFix' />
				<feColorMatrix
					in='SourceAlpha'
					result='hardAlpha'
					values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0'
				/>
				<feOffset dy={1.111} />
				<feGaussianBlur stdDeviation={1.666} />
				<feComposite in2='hardAlpha' operator='out' />
				<feColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.04 0' />
				<feBlend
					in2='BackgroundImageFix'
					result='effect1_dropShadow_857_4403'
				/>
				<feBlend
					in='SourceGraphic'
					in2='effect1_dropShadow_857_4403'
					result='shape'
				/>
			</filter>
			<filter
				id='d'
				width={8.441}
				height={9.443}
				x={14.672}
				y={8.098}
				colorInterpolationFilters='sRGB'
				filterUnits='userSpaceOnUse'
			>
				<feFlood floodOpacity={0} result='BackgroundImageFix' />
				<feColorMatrix
					in='SourceAlpha'
					result='hardAlpha'
					values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0'
				/>
				<feOffset dy={1.111} />
				<feGaussianBlur stdDeviation={1.666} />
				<feComposite in2='hardAlpha' operator='out' />
				<feColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.04 0' />
				<feBlend
					in2='BackgroundImageFix'
					result='effect1_dropShadow_857_4403'
				/>
				<feBlend
					in='SourceGraphic'
					in2='effect1_dropShadow_857_4403'
					result='shape'
				/>
			</filter>
		</defs>
	</svg>
);
export default Crown;
