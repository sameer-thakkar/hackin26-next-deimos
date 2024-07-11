import React from 'react';

type Props = {
	className?: string;
	children: React.ReactNode;
};

class CustomFieldWrapper extends React.Component<Props> {
	shouldComponentUpdate(nextProps: Props) {
		return this.props.children !== (nextProps as any).children;
	}

	render() {
		return (
			<div className={`outer-field-wrapper ${this.props.className}`}>
				<div className='field-wrapper'>{this.props.children}</div>
			</div>
		);
	}
}

export default CustomFieldWrapper;
