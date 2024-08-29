const ErrorHandler = ({ error, label }: { error: any; label: string }) => {
	// eslint-disable-next-line
	console.log({ error, message: error.message, label });
	return (
		<div role='alert'>
			<p>An error occurred:</p>
			<pre>{error.message}</pre>
		</div>
	);
};

export const ErrorBoundary = ({
	children,
	label = '',
}: {
	children: JSX.Element;
	label: string;
}) => {
	try {
		return children;
	} catch (err) {
		return <ErrorHandler error={err} label={label} />;
	}
};
