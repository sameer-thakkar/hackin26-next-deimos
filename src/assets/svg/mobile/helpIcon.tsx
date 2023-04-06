import * as React from 'react';

export const HelpIconSvg = (props: any) => {
	return (
		<svg viewBox='0 0 35 14' id='help-icon' {...props}>
			<defs>
				<style>
					{
						'\n\t\t.cls-1{fill:#535353;font-size:14px;font-family:Graphik-Medium,Graphik;font-weight:500}\n\t'
					}
				</style>
			</defs>
			<text id='HELP' className='cls-1'>
				<tspan x={0} y={0}>
					{'HELP'}
				</tspan>
			</text>
		</svg>
	);
};
