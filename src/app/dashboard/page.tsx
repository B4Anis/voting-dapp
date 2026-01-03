"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import StatsCard from "@/components/StatsCard";
import CandidateCard from "@/components/CandidateCard";
import StatusBanner from "@/components/StatusBanner";
import SkeletonCard from "@/components/SkeletonCard";
import {
    MOCK_WALLET_ADDRESS,
    ELECTIONS,
    ELECTION_1_CANDIDATES,
    ELECTION_2_CANDIDATES,
    DASHBOARD_STATS,
    VOTE_TRANSACTIONS,
    getTimeRemaining
} from "@/data/constants";
import { Vote, CheckCircle, Clock, History, TrendingUp, Calendar } from "lucide-react";

export default function DashboardPage() {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<"elections" | "history" | "stats">("elections");
    const [votedElections, setVotedElections] = useState<number[]>([4]); // Already voted in election 4
    const [votedFor, setVotedFor] = useState<{[key: number]: number}>({ 4: 1 }); // Voted for candidate 1 in election 4

    useEffect(() => {
        // Simulate loading data
        const timer = setTimeout(() => {
            setIsLoading(false);
        }, 1000);

        return () => clearTimeout(timer);
    }, []);

    const handleDisconnect = () => {
        console.log("Wallet disconnected");
        router.push("/");
    };

    const handleVote = (electionId: number, candidateId: number) => {
        console.log(`Voted for candidate ${candidateId} in election ${electionId}`);
        setVotedElections([...votedElections, electionId]);
        setVotedFor({ ...votedFor, [electionId]: candidateId });
    };

    const tabs = [
        { id: "elections", label: "Active Elections", icon: Vote },
        { id: "history", label: "Vote History", icon: History },
        { id: "stats", label: "Statistics", icon: TrendingUp }
    ] as const;

    const activeElections = ELECTIONS.filter(e => e.status === 'active');
    const upcomingElections = ELECTIONS.filter(e => e.status === 'pending');
    const endedElections = ELECTIONS.filter(e => e.status === 'ended');

    return (
        <div className="min-h-screen bg-mesh">
            <Navbar
                walletAddress={MOCK_WALLET_ADDRESS}
                onDisconnect={handleDisconnect}
            />

            {/* Main Content */}
            <main className="pt-24 pb-12 px-4 sm:px-6 lg:px-8">
                <div className="max-w-7xl mx-auto">
                    {/* Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
                        <div>
                            <h1 className="text-2xl sm:text-3xl font-bold text-white mb-2">
                                Voter Dashboard
                            </h1>
                            <p className="text-slate-400">
                                Participate in elections and track your voting history
                            </p>
                        </div>

                        <button
                            onClick={() => router.push("/admin")}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800/50 border border-slate-700/50 text-slate-300 hover:text-white hover:border-slate-600 transition-all"
                        >
                            <Vote className="w-4 h-4" />
                            <span className="text-sm font-medium">Organizer Panel</span>
                        </button>
                    </div>

                    {/* Tab Navigation */}
                    <div className="flex flex-wrap gap-2 mb-8 p-1 bg-slate-800/30 rounded-xl border border-slate-700/50">
                        {tabs.map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === tab.id
                                        ? "bg-indigo-500 text-white"
                                        : "text-slate-400 hover:text-white hover:bg-slate-700/50"
                                    }`}
                            >
                                <tab.icon className="w-4 h-4" />
                                {tab.label}
                            </button>
                        ))}
                    </div>

                    {isLoading ? (
                        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                            {Array.from({ length: 6 }).map((_, index) => (
                                <SkeletonCard key={index} />
                            ))}
                        </div>
                    ) : (
                        <>
                            {/* Elections Tab */}
                            {activeTab === "elections" && (
                                <div className="space-y-8">
                                    {/* Stats Cards */}
                                    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                                        <StatsCard
                                            title="Elections Voted"
                                            value={DASHBOARD_STATS.electionsVotedIn.toString()}
                                            icon="sparkles"
                                            trend={{ value: 0, isPositive: true }}
                                            color="green"
                                        />
                                        <StatsCard
                                            title="Eligible Elections"
                                            value={DASHBOARD_STATS.electionsEligible.toString()}
                                            icon="trending"
                                            trend={{ value: 0, isPositive: true }}
                                            color="indigo"
                                        />
                                        <StatsCard
                                            title="Active Elections"
                                            value={activeElections.length.toString()}
                                            icon="coins"
                                            trend={{ value: 0, isPositive: true }}
                                            color="orange"
                                        />
                                        <StatsCard
                                            title="Upcoming"
                                            value={upcomingElections.length.toString()}
                                            icon="sparkles"
                                            trend={{ value: 0, isPositive: true }}
                                            color="purple"
                                        />
                                    </div>

                                    {/* Active Elections */}
                                    {activeElections.length > 0 && (
                                        <div>
                                            <h2 className="text-xl font-bold text-white mb-4">
                                                Active Elections
                                            </h2>
                                            <div className="space-y-6">
                                                {activeElections.map((election) => (
                                                    <div key={election.id} className="space-y-4">
                                                        <StatusBanner status="active" />
                                                        <div className="bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 rounded-2xl p-6">
                                                            <div className="mb-6">
                                                                <h3 className="text-2xl font-bold text-white mb-2">
                                                                    {election.title}
                                                                </h3>
                                                                <p className="text-slate-400 mb-4">
                                                                    {election.description}
                                                                </p>
                                                                <div className="flex items-center gap-4 text-sm text-slate-500">
                                                                    <span className="flex items-center gap-1">
                                                                        <Clock className="w-4 h-4" />
                                                                        {getTimeRemaining(election.endTime)}
                                                                    </span>
                                                                    <span className="flex items-center gap-1">
                                                                        <Vote className="w-4 h-4" />
                                                                        {election.totalVotes} votes cast
                                                                    </span>
                                                                </div>
                                                            </div>
                                                            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                                                                {(election.id === 1 ? ELECTION_1_CANDIDATES : ELECTION_2_CANDIDATES).map((candidate) => (
                                                                    <CandidateCard
                                                                        key={candidate.id}
                                                                        candidate={candidate}
                                                                        onVote={(candidateId) => handleVote(election.id, candidateId)}
                                                                        hasVoted={votedElections.includes(election.id)}
                                                                        votedFor={votedFor[election.id] || null}
                                                                        disabled={false}
                                                                    />
                                                                ))}
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {/* Upcoming Elections */}
                                    {upcomingElections.length > 0 && (
                                        <div>
                                            <h2 className="text-xl font-bold text-white mb-4">
                                                Upcoming Elections
                                            </h2>
                                            <div className="space-y-4">
                                                {upcomingElections.map((election) => (
                                                    <div key={election.id} className="bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 rounded-2xl p-6">
                                                        <StatusBanner status="upcoming" />
                                                        <div className="mt-4">
                                                            <h3 className="text-xl font-bold text-white mb-2">
                                                                {election.title}
                                                            </h3>
                                                            <p className="text-slate-400">
                                                                {election.description}
                                                            </p>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Vote History Tab */}
                            {activeTab === "history" && (
                                <div className="space-y-4">
                                    <h2 className="text-xl font-bold text-white mb-4">
                                        Your Vote History
                                    </h2>
                                    {VOTE_TRANSACTIONS.map((transaction) => (
                                        <div key={transaction.id} className="bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 rounded-xl p-6">
                                            <div className="flex items-start justify-between">
                                                <div className="flex-1">
                                                    <h3 className="text-lg font-semibold text-white mb-1">
                                                        {transaction.electionTitle}
                                                    </h3>
                                                    <p className="text-indigo-400 mb-2">
                                                        Voted for: {transaction.candidateName}
                                                    </p>
                                                    <p className="text-sm text-slate-500">
                                                        {new Date(transaction.timestamp).toLocaleDateString('en-US', {
                                                            year: 'numeric',
                                                            month: 'long',
                                                            day: 'numeric',
                                                            hour: '2-digit',
                                                            minute: '2-digit'
                                                        })}
                                                    </p>
                                                </div>
                                                <CheckCircle className="w-6 h-6 text-green-400" />
                                            </div>
                                            <div className="mt-4 pt-4 border-t border-slate-700/50">
                                                <p className="text-xs text-slate-600 font-mono truncate">
                                                    TX: {transaction.transactionHash}
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* Statistics Tab */}
                            {activeTab === "stats" && (
                                <div className="space-y-6">
                                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                                        <div className="bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 rounded-2xl p-6">
                                            <h3 className="text-lg font-semibold text-white mb-4">
                                                Participation Rate
                                            </h3>
                                            <div className="text-4xl font-bold text-indigo-400 mb-2">
                                                {Math.round((DASHBOARD_STATS.electionsVotedIn / DASHBOARD_STATS.electionsEligible) * 100)}%
                                            </div>
                                            <p className="text-slate-500">
                                                {DASHBOARD_STATS.electionsVotedIn} of {DASHBOARD_STATS.electionsEligible} elections
                                            </p>
                                        </div>
                                        <div className="bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 rounded-2xl p-6">
                                            <h3 className="text-lg font-semibold text-white mb-4">
                                                Total Votes Cast
                                            </h3>
                                            <div className="text-4xl font-bold text-green-400 mb-2">
                                                {DASHBOARD_STATS.totalVotesCast}
                                            </div>
                                            <p className="text-slate-500">
                                                Across all elections
                                            </p>
                                        </div>
                                        <div className="bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 rounded-2xl p-6">
                                            <h3 className="text-lg font-semibold text-white mb-4">
                                                Upcoming Opportunities
                                            </h3>
                                            <div className="text-4xl font-bold text-yellow-400 mb-2">
                                                {DASHBOARD_STATS.upcomingElections}
                                            </div>
                                            <p className="text-slate-500">
                                                New elections starting soon
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </main>
        </div>
    );
}
