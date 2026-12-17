
import "./LoadingScreen.css";

interface LoadingScreenProps {
    message?: string;
}

export default function LoadingScreen({
    message = "Preparing your dashboard...",
}: LoadingScreenProps) {
    return (
        <div className="water-loading-screen">
            <div className="water-loading-content">

                <h1 className="water-loading-title">
                    University of ABCD
                </h1>

                <p className="water-loading-subtitle">
                    Smart Water Management System
                </p>

                <div className="water-droplet">
                    <svg
                        viewBox="0 0 200 240"
                        className="water-droplet-svg"
                        xmlns="http://www.w3.org/2000/svg"
                        role="img"
                        aria-label="Animated water droplet filling with water"
                    >
                        <defs>
                            <clipPath id="aquaDropletClip">
                                <path d="M100 12 C82 48 28 108 28 155 A72 72 0 0 0 172 155 C172 108 118 48 100 12 Z" />
                            </clipPath>
                        </defs>

                        <g clipPath="url(#aquaDropletClip)">
                            <g className="water-level">
                                <rect
                                    x="20"
                                    y="120"
                                    width="160"
                                    height="140"
                                    className="water-fill"
                                />

                                <path
                                    className="water-wave"
                                    d="M-100 120 Q-75 105 -50 120 T0 120 T50 120 T100 120 T150 120 T200 120 T250 120 T300 120 V250 H-100 Z"
                                />
                            </g>
                        </g>

                        <path
                            d="M100 12 C82 48 28 108 28 155 A72 72 0 0 0 172 155 C172 108 118 48 100 12 Z"
                            className="droplet-outline"
                        />
                    </svg>
                </div>

                <h2 className="water-loading-message">
                    {message}
                </h2>

                <p className="water-loading-description">
                    Connecting, securing and synchronizing your data...
                </p>

                <div className="water-loading-indicator">
                    <span />
                </div>

            </div>
        </div>
    );
}
