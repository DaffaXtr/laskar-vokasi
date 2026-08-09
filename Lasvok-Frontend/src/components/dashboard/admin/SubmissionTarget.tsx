"use client";
import { ApexOptions } from "apexcharts";
import dynamic from "next/dynamic";
import { useState } from "react";
import { MoreDotIcon } from "@/icons";

const ReactApexChart = dynamic(() => import("react-apexcharts"), {
    ssr: false,
});

interface SubmissionTargetProps {
    ratio?: number;
    studentsSubmitted?: number;
    studentsPending?: number;
}

export default function SubmissionTarget({
    ratio = 84.2,
    studentsSubmitted = 715,
    studentsPending = 135
}: SubmissionTargetProps) {
    const series = [parseFloat(ratio.toFixed(1))];
    const options: ApexOptions = {
        colors: ["#465FFF"],
        chart: {
            fontFamily: "Outfit, sans-serif",
            type: "radialBar",
            height: 330,
            sparkline: {
                enabled: true,
            },
        },
        plotOptions: {
            radialBar: {
                startAngle: -85,
                endAngle: 85,
                hollow: {
                    size: "80%",
                },
                track: {
                    background: "#E4E7EC",
                    strokeWidth: "100%",
                    margin: 5,
                },
                dataLabels: {
                    name: {
                        show: false,
                    },
                    value: {
                        show: false,
                    },
                },
            },
        },
        fill: {
            type: "solid",
            colors: ["#465FFF"],
        },
        stroke: {
            lineCap: "round",
        },
        labels: ["Selesai"],
    };

    const diff = ratio - 80;
    const isMelampaui = diff >= 0;

    return (
        <div className="rounded-2xl border border-gray-200 bg-gray-25 p-6 dark:border-gray-800 dark:bg-white/[0.03] shadow-theme-xs">
            <div className="flex justify-between items-center mb-4">
                <div>
                    <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
                        Target Pengumpulan
                    </h3>
                    <p className="text-theme-sm text-gray-500 dark:text-gray-400 mt-0.5">
                        Rasio kelulusan dan pengumpulan tugas ospek mahasiswa
                    </p>
                </div>
            </div>

            <div className="relative flex justify-center items-center">
                <div className="max-h-[300px] w-full max-w-[280px]">
                    <ReactApexChart
                        options={options}
                        series={series}
                        type="radialBar"
                        height={300}
                    />
                </div>
                <div className="absolute flex flex-col items-center justify-center" style={{ transform: "translateY(15px)" }}>
                    <span className="text-3xl font-semibold text-gray-800 dark:text-white/90">
                        {ratio.toFixed(1)}%
                    </span>
                    <span className={`mt-2.5 rounded-full px-3 py-1 text-xs font-semibold ${isMelampaui ? "bg-success-50 dark:bg-success-500/10 text-success-600 dark:text-success-400" : "bg-error-50 dark:bg-error-500/10 text-error-600 dark:text-error-400"}`}>
                        {isMelampaui ? `+${diff.toFixed(1)}% Melampaui` : `${diff.toFixed(1)}% Kurang`}
                    </span>
                </div>
            </div>

            <div className="flex items-center justify-around gap-4 pt-6 border-t border-gray-100 dark:border-gray-800 mt-6 text-center">
                <div>
                    <p className="text-theme-xs text-gray-500 dark:text-gray-400">Target Rasio</p>
                    <p className="text-theme-lg font-bold text-gray-800 dark:text-white/90 mt-0.5">80.0%</p>
                </div>
                <div className="w-px bg-gray-200 h-7 dark:bg-gray-800" />
                <div>
                    <p className="text-theme-xs text-gray-500 dark:text-gray-400">Tugas Lengkap</p>
                    <p className="text-theme-lg font-bold text-success-500 mt-0.5">{studentsSubmitted} Mhs</p>
                </div>
                <div className="w-px bg-gray-200 h-7 dark:bg-gray-800" />
                <div>
                    <p className="text-theme-xs text-gray-500 dark:text-gray-400">Belum Lengkap</p>
                    <p className="text-theme-lg font-bold text-gray-500 dark:text-gray-400 mt-0.5">{studentsPending} Mhs</p>
                </div>
            </div>
        </div>
    );
}
