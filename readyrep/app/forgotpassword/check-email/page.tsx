"use client";

import { Suspense } from "react";
import CheckEmailPage from "./CheckEmailPage";

export default function CheckEmailRoute() {
	return (
		<Suspense fallback={null}>
			<CheckEmailPage />
		</Suspense>
	);
}
