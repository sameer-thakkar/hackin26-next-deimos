import type { SVGProps } from 'react';

const BellSvg = (props: SVGProps<SVGSVGElement>) => (
	<svg
		xmlns='http://www.w3.org/2000/svg'
		xmlnsXlink='http://www.w3.org/1999/xlink'
		preserveAspectRatio='xMidYMid meet'
		viewBox='0 0 800 800'
		width='100%'
		height='100%'
		{...props}
	>
		<defs>
			<animateTransform
				repeatCount='indefinite'
				dur='4s'
				begin='0s'
				xlinkHref='#_R_G_L_0_G_D_0_P_0_G_0_T_0'
				fill='freeze'
				attributeName='transform'
				from='0'
				to='0'
				type='rotate'
				additive='sum'
				keyTimes='0;0.0578667;0.11575;0.1736167;0.2314833;0.2893473;1'
				values='0;14.051;-14.051;9.185;-9.185;0;0'
				keySplines='0.333 0 0.355 1;0.333 0 0.667 1;0.333 0 0.667 1;0.333 0 0.667 1;0.333 0 0.667 1;0 0 0 0'
				calcMode='spline'
			/>
			<animateTransform
				repeatCount='indefinite'
				dur='4s'
				begin='0s'
				xlinkHref='#_R_G_L_0_G_D_0_P_0_G_0_T_0'
				fill='freeze'
				attributeName='transform'
				from='0.014 3.868'
				to='0.014 3.868'
				type='translate'
				additive='sum'
				keyTimes='0;1'
				values='0.014 3.868;0.014 3.868'
				keySplines='0 0 1 1'
				calcMode='spline'
			/>
			<animateTransform
				repeatCount='indefinite'
				dur='4s'
				begin='0s'
				xlinkHref='#_R_G_L_0_G_D_1_P_0_G_0_T_0'
				fill='freeze'
				attributeName='transform'
				from='0'
				to='0'
				type='rotate'
				additive='sum'
				keyTimes='0;0.0115833;0.06945;0.1273167;0.1851833;0.24305;0.300925;0.3588;0.4166667;0.475;1'
				values='0;0;20;-20;14.051;-14.051;6.12;-6.12;2;0;0'
				keySplines='0.333 0 0.667 1;0.333 0 0.667 1;0.333 0 0.667 1;0.333 0 0.667 1;0.333 0 0.667 1;0.333 0 0.667 1;0.333 0 0.667 1;0.333 0 0.667 1;0.333 0 0.667 1;0 0 0 0'
				calcMode='spline'
			/>
			<animateTransform
				repeatCount='indefinite'
				dur='4s'
				begin='0s'
				xlinkHref='#_R_G_L_0_G_D_1_P_0_G_0_T_0'
				fill='freeze'
				attributeName='transform'
				from='0.028 10.164'
				to='0.028 10.164'
				type='translate'
				additive='sum'
				keyTimes='0;1'
				values='0.028 10.164;0.028 10.164'
				keySplines='0 0 1 1'
				calcMode='spline'
			/>
			<animate
				attributeType='XML'
				attributeName='opacity'
				dur='4s'
				from='0'
				to='1'
				xlinkHref='#time_group'
			/>
		</defs>
		<g id='_R_G'>
			<g
				id='_R_G_L_0_G'
				transform=' translate(400, 400) scale(50, 50) translate(0, 0)'
			>
				<g
					id='_R_G_L_0_G_D_0_P_0_G_0_T_0'
					transform=' translate(-0.014, -5.159)'
				>
					<path
						id='_R_G_L_0_G_D_0_P_0'
						fill='#E5D200'
						fillOpacity='1'
						fillRule='nonzero'
						d=' M2.19 -2.97 C2.77,-2.39 3.1,-1.6 3.1,-0.77 C3.1,2.84 4.65,3.88 4.65,3.88 C4.65,3.88 -4.65,3.88 -4.65,3.88 C-4.65,3.88 -3.1,2.84 -3.1,-0.77 C-3.1,-1.6 -2.77,-2.39 -2.19,-2.97 C-1.61,-3.55 -0.82,-3.87 0,-3.87 C0.82,-3.87 1.61,-3.55 2.19,-2.97z '
					/>
				</g>
				<g
					id='_R_G_L_0_G_D_1_P_0_G_0_T_0'
					transform=' translate(-0.03, -5.255)'
				>
					<path
						id='_R_G_L_0_G_D_1_P_0'
						stroke='#E5D200'
						strokeLinecap='round'
						strokeLinejoin='round'
						fill='none'
						strokeWidth='1'
						strokeOpacity='1'
						d=' M-0.89 -0.26 C-0.8,-0.1 -0.67,0.03 -0.52,0.12 C-0.36,0.21 -0.18,0.26 0,0.26 C0.18,0.26 0.36,0.21 0.52,0.12 C0.67,0.03 0.8,-0.1 0.89,-0.26 '
					/>
				</g>
			</g>
		</g>
		<g id='time_group' />
	</svg>
);

export default BellSvg;
