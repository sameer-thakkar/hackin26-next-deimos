import type { SVGProps } from 'react';

interface IExternalLinkProps extends SVGProps<SVGSVGElement> {
	className?: string;
	width?: number;
	height?: number;
	strokeColor?: string;
}

export const ExternalLink = ({
	className,
	width = 12,
	height = 12,
	strokeColor = '#222222',
	...props
}: IExternalLinkProps) => (
	<svg
		width={width}
		height={height}
		viewBox='0 0 12 12'
		fill='none'
		xmlns='http://www.w3.org/2000/svg'
		className={className}
		{...props}
	>
		<path
			d='M5.55026 1.50104C3.72581 1.50432 2.77043 1.54911 2.15987 2.15965C1.50098 2.81853 1.50098 3.87898 1.50098 5.99985C1.50098 8.12075 1.50098 9.1812 2.15987 9.84005C2.81876 10.4989 3.87924 10.4989 6.00021 10.4989C8.12111 10.4989 9.18161 10.4989 9.84051 9.84005C10.4511 9.22955 10.4959 8.2742 10.4992 6.4498'
			stroke={strokeColor}
			strokeLinecap='round'
			strokeLinejoin='round'
		/>
		<path
			d='M10.2402 1.75876L7.46558 4.52575M10.2402 1.75876C9.99323 1.5115 8.32943 1.53455 7.97768 1.53955M10.2402 1.75876C10.4872 2.00601 10.4642 3.67164 10.4592 4.02377'
			stroke={strokeColor}
			strokeLinecap='round'
			strokeLinejoin='round'
		/>
	</svg>
);

export const ExternalLinkHovered = ({
	className,
	width = 12,
	height = 12,
	strokeColor = '#222222',
	...props
}: IExternalLinkProps) => (
	<svg
		width={width}
		height={height}
		viewBox='0 0 13 13'
		fill='none'
		xmlns='http://www.w3.org/2000/svg'
		className={className}
		{...props}
	>
		<path
			d='M5.55026 1.87653C3.72581 1.87981 2.77043 1.9246 2.15987 2.53514C1.50098 3.19402 1.50098 4.25447 1.50098 6.37534C1.50098 8.49624 1.50098 9.55669 2.15987 10.2155C2.81876 10.8744 3.87924 10.8744 6.00021 10.8744C8.12111 10.8744 9.18161 10.8744 9.84051 10.2155C10.4511 9.60504 10.4959 8.64969 10.4992 6.82529'
			stroke={strokeColor}
			strokeLinecap='round'
			strokeLinejoin='round'
		/>
		<path
			d='M11.7747 0.597073L9 3.36407M11.7747 0.597073C11.5277 0.349818 9.86385 0.372868 9.5121 0.377868M11.7747 0.597073C12.0216 0.844328 11.9986 2.50996 11.9936 2.86209'
			stroke={strokeColor}
			strokeLinecap='round'
			strokeLinejoin='round'
		/>
	</svg>
);
