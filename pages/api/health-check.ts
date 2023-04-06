// @ts-expect-error TS(6133): 'req' is declared but its value is never read.
export default function handler(req: any, res: any) {
	res.status(200).json({
		status: 'Ok',
	});
}
