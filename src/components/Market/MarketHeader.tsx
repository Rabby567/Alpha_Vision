/**
 * ===========================================================
 * Component : MarketHeader
 * Description : Market Page Header
 * Author : AlphaVision Team
 * ===========================================================
 */

import { Wifi } from "lucide-react";

export default function MarketHeader() {

    return (

        <div className="flex items-start justify-between">

            <div>

                <h1 className="text-3xl font-bold text-white">
                    Market
                </h1>

                <p className="mt-2 text-slate-400">
                    Monitor crypto, forex, stocks and commodities from one dashboard.
                </p>

            </div>

            <div className="flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-4 py-2">

                <Wifi className="h-4 w-4 text-green-400" />

                <span className="text-sm text-green-400">
                    Live Market
                </span>

            </div>

        </div>

    );

}