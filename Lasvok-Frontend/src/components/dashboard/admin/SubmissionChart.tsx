"use client";
import React from "react";
import dynamic from "next/dynamic";
import { ApexOptions } from "apexcharts";

const Chart = dynamic(() => import("react-apexcharts"), { ssr: false });

interface SubmissionChartProps {
    categories?: string[];
    uploaded?: number[];
    approved?: number[];
}

export default function SubmissionChart({
    categories = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"],
    uploaded = [150, 230, 180, 290, 420, 310, 480],
    approved = [120, 190, 160, 240, 350, 280, 410],
}: SubmissionChartProps) {
    const options: ApexOptions = {
        legend: {
            show: true,
            position: "top",
            horizontalAlign: "right",
            fontFamily: "Outfit, sans-serif",
        },
        colors: ["#465FFF", "#10B981"],
        chart: {
            fontFamily: "Outfit, sans-serif",
            height: 310,
            type: "area",
            toolbar: {
                show: false,
            },
        },
        stroke: {
            curve: "smooth",
            width: [2, 2],
        },
        fill: {
            type: "gradient",
            gradient: {
                opacityFrom: 0.35,
                opacityTo: 0.05,
            },
        },
        markers: {
            size: 0,
            hover: {
                size: 5,
            },
        },
        grid: {
            xaxis: {
                lines: {
                    show: false,
                },
            },
            yaxis: {
                lines: {
                    show: true,
                },
            },
        },
        dataLabels: {
            enabled: false,
        },
        tooltip: {
            enabled: true,
        },
        xaxis: {
            type: "category",
            categories: categories,
            axisBorder: {
                show: false,
            },
            axisTicks: {
                show: false,
            },
        },
        yaxis: {
            labels: {
                style: {
                    fontSize: "12px",
                    colors: ["#6B7280"],
                },
            },
        },
    };

    const series = [
        {
            name: "Tugas Diunggah",
            data: uploaded,
        },
        {
            name: "Tugas Disetujui (Approved)",
            data: approved,
        },
    ];

    return (
        <div className="rounded-2xl border border-gray-200 bg-gray-25 px-5 pb-5 pt-5 dark:border-gray-800 dark:bg-white/[0.03] sm:px-6 sm:pt-6 shadow-theme-xs">
            <div className="flex flex-col gap-2 mb-6">
                <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
                    Tren Pengumpulan Tugas Mingguan
                </h3>
                <p className="text-theme-sm text-gray-500 dark:text-gray-400">
                    Statistik jumlah berkas yang diunggah dan lolos verifikasi siber setiap hari.
                </p>
            </div>

            <div className="max-w-full overflow-x-auto custom-scrollbar">
                <div className="min-w-[500px] xl:min-w-full">
                    <Chart options={options} series={series} type="area" height={310} />
                </div>
            </div>
        </div>
    );
}
