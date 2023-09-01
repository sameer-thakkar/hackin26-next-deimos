export const TicketClockSvg = (props: React.SVGProps<SVGSVGElement>) => (
	<svg
		xmlns='http://www.w3.org/2000/svg'
		width='16'
		height='16'
		fill='none'
		viewBox='0 0 16 16'
		{...props}
	>
		<path
			fill='#444'
			fillRule='evenodd'
			d='M6.296 1.228a.45.45 0 01.606-.174l1.37.74a.45.45 0 01.237.396v.032c.017.286.097.564.233.816a1.848 1.848 0 002.522.724.45.45 0 01.45.006l1.38.82a.45.45 0 01.16.611l-.301.527a4.486 4.486 0 00-.802-.414l.1-.176-.787-.468A2.75 2.75 0 017.95 3.47V3.47a2.858 2.858 0 01-.324-1l-.765-.412L5.609 4.26l2.485 1.436a4.52 4.52 0 00-.758.603L5.163 5.044l-.699 1.23-2.396 4.149.773.437a2.96 2.96 0 011.017-.223h.001a2.75 2.75 0 012.826 2.395l.783.45.254-.441c.236.185.491.347.762.483l-.459.798a.45.45 0 01-.615.167l-1.373-.79a.451.451 0 01-.232-.384 1.848 1.848 0 00-1.912-1.777c-.302.011-.597.09-.865.229a.45.45 0 01-.43-.008l-1.37-.775a.45.45 0 01-.168-.618l2.622-4.54.897-1.578a.455.455 0 01.05-.088l1.667-2.932z'
			clipRule='evenodd'
		></path>
		<path
			stroke='#444'
			strokeLinecap='round'
			strokeLinejoin='round'
			strokeWidth='0.942'
			d='M10.297 7.884v2.126l1.501.5'
		></path>
		<path
			stroke='#444'
			strokeLinecap='round'
			strokeWidth='0.8'
			d='M10.5 6a3.5 3.5 0 11-3.163 5'
		></path>
		<circle
			cx='10.5'
			cy='9.5'
			r='3.5'
			stroke='#444'
			strokeDasharray='0.47 1.22'
			strokeLinecap='round'
			strokeWidth='0.8'
		></circle>
	</svg>
);
