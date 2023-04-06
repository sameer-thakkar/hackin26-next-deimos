import React from "react";

const Conditional: React.FC<{ if: any }> = (props) => (
	<React.Fragment>
		{props.if ? props.children : null}
	</React.Fragment>
);

export default Conditional;
