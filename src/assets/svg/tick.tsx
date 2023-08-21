const Tick = (props: any) => {
	return (
		<svg
			width='16'
			height='16'
			viewBox='0 0 16 16'
			fill='none'
			xmlns='http://www.w3.org/2000/svg'
		>
			<path
				d='M14 3.33331L5.75 12L2 8.06059'
				stroke={props.color ?? '#444444'}
				stroke-linecap='round'
				stroke-linejoin='round'
			/>
		</svg>
	);
};

export default Tick;
