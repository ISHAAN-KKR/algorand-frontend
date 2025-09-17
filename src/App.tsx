import React, { useState, useEffect } from "react";
import { PeraWalletConnect } from "@perawallet/connect";
import algosdk from "algosdk";

const peraWallet = new PeraWalletConnect();

interface Idea {
  id: number;
  title: string;
  description: string;
  votes: number;
  votedBy: string[];
}

const ADMIN_ADDRESS = "UTYCBQNBDEOWQWPLNSB5YGYACG626D7W34L6JAVY5K64UVQYLE7XLHZFBA";
const ADMIN_SEED_PHRASE = "asthma door faint pipe jewel seminar hurt couch snake royal day reject crawl scan usual disagree play clerk level bomb stairs awful decline absorb peasant";

interface IdeaWithReward extends Idea {
  rewardAmount?: number;
  rewarded?: boolean;
}

const App: React.FC = () => {
  const [address, setAddress] = useState<string | null>(null);
  const [ideas, setIdeas] = useState<IdeaWithReward[]>([
    {
      id: 1,
      title: "Decentralized Learning Platform",
      description: "A blockchain-based platform for peer-to-peer education where students can earn tokens for completing courses and teachers get rewarded for quality content.",
      votes: 12,
      votedBy: [],
      rewarded: false
    },
    {
      id: 2,
      title: "Green Energy Trading Network",
      description: "Smart contracts for renewable energy certificate trading, allowing homeowners to sell excess solar power directly to neighbors.",
      votes: 8,
      votedBy: [],
      rewarded: false
    },
    {
      id: 3,
      title: "NFT-Based Identity Verification",
      description: "Secure, privacy-focused digital identity system using NFTs to verify credentials without exposing personal data.",
      votes: 15,
      votedBy: [],
      rewarded: true,
      rewardAmount: 10
    }
  ]);
  const [loading, setLoading] = useState(false);
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [balance, setBalance] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [showWalletModal, setShowWalletModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [adminAddress, setAdminAddress] = useState("");
  const [seedPhrase, setSeedPhrase] = useState("");
  const [showAdminPanel, setShowAdminPanel] = useState(false);
  const [rewardAmounts, setRewardAmounts] = useState<{[key: number]: string}>({});

  // Check for existing wallet connection on component mount
  useEffect(() => {
    peraWallet.reconnectSession().then((accounts) => {
      if (accounts && accounts.length > 0) {
        setAddress(accounts[0]);
        fetchBalance(accounts[0]);
      }
    }).catch((e) => {
      console.log("No existing session found");
    });

    // Handle wallet disconnect
    peraWallet.connector?.on('disconnect', () => {
      setAddress(null);
      setBalance(null);
    });

    return () => {
      // Clean up event listeners if needed
      if (peraWallet.connector) {
        peraWallet.connector.off('disconnect');
      }
    };
  }, []);

  // Check if admin
  const checkAdminStatus = (walletAddress: string) => {
    if (walletAddress === ADMIN_ADDRESS) {
      setShowAdminLogin(true);
    }
  };

  // Admin login
  const adminLogin = () => {
    if (adminAddress === ADMIN_ADDRESS && seedPhrase === ADMIN_SEED_PHRASE) {
      setIsAdmin(true);
      setAddress(adminAddress);
      setBalance(2.96); // Admin balance
      setShowAdminLogin(false);
      setShowWalletModal(false);
      setSuccessMessage("Admin login successful!");
      setShowSuccessModal(true);
    } else {
      setSuccessMessage("Invalid credentials! Please check your wallet address and seed phrase.");
      setShowSuccessModal(true);
    }
  };

  // Connect wallet
  const connectWallet = async () => {
    try {
      const accounts = await peraWallet.connect();
      if (accounts && accounts.length > 0) {
        setAddress(accounts[0]);
        fetchBalance(accounts[0]);
        checkAdminStatus(accounts[0]);
        setShowWalletModal(false);
      }
    } catch (err) {
      console.error("Wallet connection failed:", err);
    }
  };

  // Disconnect wallet
  const disconnectWallet = () => {
    peraWallet.disconnect();
    setAddress(null);
    setBalance(null);
    setIsAdmin(false);
    setShowAdminPanel(false);
  };

  // Fetch balance
  const fetchBalance = async (addr: string) => {
    try {
      // Using actual balance fetching (you'll need to implement getAccountBalance)
      // const amt = await getAccountBalance(addr);
      // setBalance(amt / 1_000_000);
      
      // For now, setting a mock balance for demo purposes
      setBalance(1.000);
    } catch (err) {
      console.error("Failed to fetch balance:", err);
      setBalance(0);
    }
  };

  // Add idea
  const addIdea = async () => {
    if (!address || !title || !desc) {
      return;
    }
    setLoading(true);

    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 1500));

    try {
      const newIdea: IdeaWithReward = {
        id: Date.now(),
        title,
        description: desc,
        votes: 0,
        votedBy: [],
        rewarded: false
      };
      
      setIdeas(prevIdeas => [newIdea, ...prevIdeas]);
      setTitle("");
      setDesc("");
      setShowForm(false);
      setSuccessMessage("Your innovative idea has been shared with the community!");
      setShowSuccessModal(true);
    } catch (err) {
      console.error("Failed to add idea:", err);
    }
    setLoading(false);
  };

  // Reward idea (Admin only)
  const rewardIdea = async (ideaId: number, amount: number) => {
    if (!isAdmin) return;
    
    setLoading(true);
    
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setIdeas(prevIdeas =>
        prevIdeas.map(idea =>
          idea.id === ideaId
            ? { ...idea, rewarded: true, rewardAmount: amount }
            : idea
        )
      );
      
      setSuccessMessage(`Successfully rewarded ${amount} ALGO to the idea owner!`);
      setShowSuccessModal(true);
      
      // Clear reward amount for this idea
      setRewardAmounts(prev => ({
        ...prev,
        [ideaId]: ""
      }));
    } catch (err) {
      console.error("Failed to reward idea:", err);
    }
    setLoading(false);
  };

  // Vote for idea
  const voteIdea = async (id: number) => {
    if (!address) return;
    
    const idea = ideas.find(i => i.id === id);
    if (idea?.votedBy.includes(address)) {
      setSuccessMessage("You have already voted for this idea!");
      setShowSuccessModal(true);
      return;
    }
    
    setLoading(true);
    
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 800));
    
    try {
      setIdeas(prevIdeas => 
        prevIdeas.map(idea => 
          idea.id === id ? { 
            ...idea, 
            votes: idea.votes + 1,
            votedBy: [...idea.votedBy, address]
          } : idea
        )
      );
      setSuccessMessage("Vote recorded successfully! Thank you for participating.");
      setShowSuccessModal(true);
    } catch (err) {
      console.error("Failed to vote:", err);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Left Sidebar - Desktop */}
      <div className="fixed left-0 top-0 bottom-0 w-20 bg-slate-800/50 backdrop-blur-sm border-r border-white/10 z-30 hidden lg:flex flex-col items-center justify-center">
        <div className="flex flex-col items-center justify-center space-y-8">
          <div style={{ writingMode: 'vertical-rl', textOrientation: 'mixed' }} className="transform rotate-180">
            <p className="text-xs text-gray-400 tracking-widest mb-4">SPONSORED BY</p>
            <p className="text-sm font-bold text-cyan-400 tracking-wider mb-3">RISE IN</p>
            <p className="text-sm font-bold text-emerald-400 tracking-wider">ALGORAND</p>
          </div>
        </div>
      </div>

      {/* Right Sidebar - Desktop */}
      <div className="fixed right-0 top-0 bottom-0 w-20 bg-slate-800/50 backdrop-blur-sm border-l border-white/10 z-30 hidden lg:flex flex-col items-center justify-center">
        <div className="flex flex-col items-center justify-center space-y-8">
          <div style={{ writingMode: 'vertical-rl', textOrientation: 'mixed' }}>
            <p className="text-xs text-gray-400 tracking-widest mb-4">BUILT BY</p>
            <p className="text-sm font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent tracking-wider mb-3">TEAM LOEPAIR</p>
            <p className="text-xs text-orange-400 tracking-wider">v1.0</p>
          </div>
        </div>
      </div>

      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-4 -left-4 w-72 h-72 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse"></div>
        <div className="absolute top-1/3 -right-4 w-72 h-72 bg-cyan-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse"></div>
        <div className="absolute -bottom-8 left-1/3 w-72 h-72 bg-pink-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse"></div>
        
        {[...Array(6)].map((_, i) => (
          <div
            key={i}
            className="absolute w-2 h-2 bg-cyan-400 rounded-full opacity-30 animate-bounce"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${i * 0.5}s`,
              animationDuration: `${3 + Math.random() * 2}s`
            }}
          />
        ))}
      </div>

      {/* Main Content */}
      <div className="relative z-10 lg:ml-20 lg:mr-20 min-h-screen">
        <div className="p-6 max-w-7xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12 pt-8">
            <h1 className="text-4xl md:text-7xl font-black bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent mb-4 drop-shadow-2xl animate-pulse">
              IDEA FORGE
            </h1>
            <p className="text-lg md:text-xl text-gray-300 font-light tracking-wide">
              Decentralized Innovation on Algorand TestNet
            </p>
          </div>

          {!address ? (
            <div className="flex justify-center">
              <button
                onClick={() => setShowWalletModal(true)}
                className="group relative px-12 py-4 bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl text-white font-bold text-lg transition-all duration-300 hover:scale-110 hover:shadow-2xl hover:shadow-purple-500/50 transform active:scale-95"
              >
                <span className="relative z-10 flex items-center">
                  <svg className="w-6 h-6 mr-3" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M4 4a2 2 0 00-2 2v8a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2H4zm2 3a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
                  </svg>
                  Connect Wallet
                </span>
              </button>
            </div>
          ) : (
            <div className="space-y-8">
              {/* Wallet Info */}
              <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-3xl p-6 shadow-2xl hover:shadow-purple-500/20 transition-all duration-300 transform hover:-translate-y-1">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div className="flex-1">
                    <p className="text-sm text-gray-400 mb-1">Connected Address</p>
                    <p className="text-white font-mono text-sm break-all bg-black/30 px-3 py-2 rounded-lg">
                      {address}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    {balance !== null && (
                      <div className="text-right">
                        <p className="text-sm text-gray-400 mb-1">Balance</p>
                        <p className="text-2xl font-bold text-cyan-400">
                          {balance.toFixed(3)} ALGO
                        </p>
                      </div>
                    )}

              {/* Admin Panel */}
              {isAdmin && showAdminPanel && (
                <div className="backdrop-blur-xl bg-orange-500/10 border border-orange-500/20 rounded-3xl p-6 shadow-2xl">
                  <h3 className="text-2xl font-bold text-orange-400 mb-4 flex items-center">
                    <svg className="w-6 h-6 mr-2" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M18 8a6 6 0 01-7.743 5.743L10 14l-1 1-1 1H6v2H2v-4l4.257-4.257A6 6 0 1118 8zm-6-4a1 1 0 100 2 2 2 0 012 2 1 1 0 102 0 4 4 0 00-4-4z" clipRule="evenodd" />
                    </svg>
                    Admin Panel - Reward Ideas
                  </h3>
                  
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {ideas.map((idea) => (
                      <div key={idea.id} className="bg-slate-800/50 border border-gray-600 rounded-2xl p-4">
                        <h4 className="font-bold text-white mb-2 text-sm">{idea.title}</h4>
                        <p className="text-gray-400 text-xs mb-3 line-clamp-2">{idea.description}</p>
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-cyan-400 text-sm">Votes: {idea.votes}</span>
                          {idea.rewarded && (
                            <span className="text-green-400 text-xs bg-green-600/20 px-2 py-1 rounded">
                              Rewarded: {idea.rewardAmount} ALGO
                            </span>
                          )}
                        </div>
                        {!idea.rewarded && (
                          <div className="flex gap-2">
                            <input
                              type="number"
                              step="0.1"
                              placeholder="Amount"
                              value={rewardAmounts[idea.id] || ""}
                              onChange={(e) => setRewardAmounts(prev => ({
                                ...prev,
                                [idea.id]: e.target.value
                              }))}
                              className="flex-1 px-2 py-1 bg-slate-700 border border-gray-600 rounded text-white text-sm focus:outline-none focus:ring-1 focus:ring-orange-500"
                            />
                            <button
                              onClick={() => {
                                const amount = parseFloat(rewardAmounts[idea.id] || "0");
                                if (amount > 0) {
                                  rewardIdea(idea.id, amount);
                                }
                              }}
                              disabled={loading || !rewardAmounts[idea.id] || parseFloat(rewardAmounts[idea.id]) <= 0}
                              className="px-3 py-1 bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-500 hover:to-red-500 disabled:opacity-50 disabled:cursor-not-allowed rounded text-white text-sm font-medium transition-all duration-200"
                            >
                              {loading ? "..." : "Reward"}
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
                    <div className="flex gap-2">
                      {isAdmin && (
                        <button
                          onClick={() => setShowAdminPanel(!showAdminPanel)}
                          className="px-6 py-3 bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-500 hover:to-red-500 rounded-xl text-white font-medium transition-all duration-200 transform hover:scale-105 shadow-lg"
                        >
                          {showAdminPanel ? "Hide Admin" : "Admin Panel"}
                        </button>
                      )}
                      <button
                        onClick={() => setShowForm(!showForm)}
                        className="px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 rounded-xl text-white font-medium transition-all duration-200 transform hover:scale-105 shadow-lg"
                      >
                        {showForm ? "Cancel" : "Share Idea"}
                      </button>
                      <button
                        onClick={disconnectWallet}
                        className="px-4 py-3 bg-red-600/80 hover:bg-red-600 rounded-xl text-white font-medium transition-colors duration-200"
                      >
                        Disconnect
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Add Idea Form Modal */}
              {showForm && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                  <div className="bg-slate-900 rounded-3xl p-8 max-w-2xl w-full shadow-2xl border border-gray-700">
                    <div className="flex items-center justify-between mb-6">
                      <h2 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                        Share Your Innovation
                      </h2>
                      <button
                        onClick={() => setShowForm(false)}
                        className="text-gray-400 hover:text-gray-600 transition-colors duration-200"
                      >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                    
                    <div className="space-y-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                          Idea Title
                        </label>
                        <input
                          placeholder="Enter your revolutionary idea title..."
                          value={title}
                          onChange={(e) => setTitle(e.target.value)}
                          className="w-full px-4 py-3 bg-slate-800 border border-gray-600 rounded-xl text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                          Description
                        </label>
                        <textarea
                          placeholder="Describe your innovative solution in detail..."
                          value={desc}
                          onChange={(e) => setDesc(e.target.value)}
                          rows={4}
                          className="w-full px-4 py-3 bg-slate-800 border border-gray-600 rounded-xl text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200 resize-none"
                        />
                      </div>
                      <button
                        onClick={addIdea}
                        disabled={loading || !title || !desc}
                        className="w-full flex items-center justify-center px-6 py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white text-lg font-semibold rounded-xl hover:from-purple-500 hover:to-pink-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-105 shadow-lg"
                      >
                        {loading ? (
                          <>
                            <svg className="animate-spin -ml-1 mr-3 h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            Submitting Innovation...
                          </>
                        ) : (
                          <>
                            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                            </svg>
                            Submit Idea
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Ideas Grid */}
              <div className="space-y-6">
                <h2 className="text-4xl font-bold text-center bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
                  Community Innovations
                </h2>
                
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {ideas.map((idea, index) => (
                    <div
                      key={idea.id}
                      className="group relative backdrop-blur-xl bg-white/10 border border-white/20 rounded-3xl p-6 shadow-2xl hover:shadow-purple-500/20 transition-all duration-500 transform hover:-translate-y-2 hover:scale-105"
                    >
                      <div className="relative z-10">
                        <div className="flex justify-between items-start mb-4">
                          <h3 className="text-xl font-bold text-white leading-tight pr-3">
                            {idea.title}
                          </h3>
                          <div className="flex items-center space-x-1 bg-gradient-to-r from-cyan-500/20 to-purple-500/20 backdrop-blur-sm px-3 py-2 rounded-full flex-shrink-0 border border-white/20">
                            <svg className="h-4 w-4 text-cyan-400" fill="currentColor" viewBox="0 0 20 20">
                              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                            </svg>
                            <span className="text-sm font-bold text-cyan-400">{idea.votes}</span>
                          </div>
                        </div>
                        
                        <p className="text-gray-300 text-sm leading-relaxed mb-6">
                          {idea.description}
                        </p>

                        {idea.rewarded && (
                          <div className="mb-4 p-3 bg-green-600/20 border border-green-500/30 rounded-lg">
                            <div className="flex items-center text-green-400 text-sm">
                              <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M4 4a2 2 0 00-2 2v4a2 2 0 002 2V6h10a2 2 0 00-2-2H4zm2 6a2 2 0 012-2h8a2 2 0 012 2v4a2 2 0 01-2 2H8a2 2 0 01-2-2v-4zm6 4a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                              </svg>
                              Rewarded: {idea.rewardAmount} ALGO
                            </div>
                          </div>
                        )}
                        
                        <button
                          onClick={() => voteIdea(idea.id)}
                          disabled={loading || idea.votedBy.includes(address || "")}
                          className={`w-full flex items-center justify-center px-4 py-3 text-sm font-semibold rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-105 ${
                            idea.votedBy.includes(address || "")
                              ? "bg-gray-600/50 text-gray-400 cursor-not-allowed"
                              : "bg-gradient-to-r from-purple-600/80 to-pink-600/80 hover:from-purple-500 hover:to-pink-500 text-white shadow-lg"
                          }`}
                        >
                          {loading ? (
                            <>
                              <svg className="animate-spin -ml-1 mr-2 h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                              </svg>
                              Voting...
                            </>
                          ) : idea.votedBy.includes(address || "") ? (
                            <>
                              <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                              </svg>
                              Already Voted
                            </>
                          ) : (
                            <>
                              <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M3.293 9.707a1 1 0 010-1.414l6-6a1 1 0 011.414 0l6 6a1 1 0 01-1.414 1.414L11 5.414V17a1 1 0 11-2 0V5.414L4.707 9.707a1 1 0 01-1.414 0z" clipRule="evenodd" />
                              </svg>
                              Vote Up
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Mobile Sponsors Footer */}
        <div className="lg:hidden fixed bottom-4 left-4 right-4 z-20">
          <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-4 shadow-xl">
            <div className="flex items-center justify-between text-center">
              <div>
                <p className="text-xs text-gray-400 mb-1">SPONSORED BY</p>
                <div className="flex space-x-3">
                  <span className="text-sm font-bold text-cyan-400">RISE IN</span>
                  <span className="text-gray-500">•</span>
                  <span className="text-sm font-bold text-emerald-400">ALGORAND</span>
                </div>
              </div>
              <div className="h-6 w-px bg-white/20"></div>
              <div>
                <p className="text-xs text-gray-400 mb-1">BUILT BY</p>
                <div className="flex items-center space-x-2">
                  <span className="text-sm font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">TEAM LOEPAIR</span>
                  <span className="text-xs text-orange-400 bg-orange-600/20 px-2 py-0.5 rounded">v1.0</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Wallet Connection Modal */}
      {showWalletModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 rounded-3xl p-8 max-w-md w-full shadow-2xl border border-gray-700">
            <div className="text-center">
              <div className="mb-6">
                <div className="w-20 h-20 mx-auto bg-gradient-to-r from-purple-600 to-pink-600 rounded-full flex items-center justify-center mb-4">
                  <svg className="w-10 h-10 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M4 4a2 2 0 00-2 2v8a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2H4zm2 3a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
                  </svg>
                </div>
                <h3 className="text-2xl font-bold text-white mb-2">
                  Connect Your Wallet
                </h3>
                <p className="text-gray-400">
                  Connect your Pera Wallet to start sharing and voting on innovative ideas
                </p>
              </div>
              
              <div className="space-y-3">
                <button
                  onClick={connectWallet}
                  className="w-full flex items-center justify-center px-6 py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold rounded-xl hover:from-purple-500 hover:to-pink-500 transition-all duration-200 transform hover:scale-105 shadow-lg"
                >
                  <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M4 4a2 2 0 00-2 2v8a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2H4zm2 3a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
                  </svg>
                  Connect Pera Wallet
                </button>

                <div className="flex items-center my-4">
                  <div className="flex-grow border-t border-gray-600"></div>
                  <span className="px-3 text-gray-500 text-sm">OR</span>
                  <div className="flex-grow border-t border-gray-600"></div>
                </div>

                <button
                  onClick={() => setShowAdminLogin(true)}
                  className="w-full flex items-center justify-center px-6 py-3 bg-gradient-to-r from-orange-600 to-red-600 text-white font-semibold rounded-xl hover:from-orange-500 hover:to-red-500 transition-all duration-200 transform hover:scale-105 shadow-lg"
                >
                  <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 8a6 6 0 01-7.743 5.743L10 14l-1 1-1 1H6v2H2v-4l4.257-4.257A6 6 0 1118 8zm-6-4a1 1 0 100 2 2 2 0 012 2 1 1 0 102 0 4 4 0 00-4-4z" clipRule="evenodd" />
                  </svg>
                  Admin Login
                </button>
                
                <button
                  onClick={() => setShowWalletModal(false)}
                  className="w-full px-6 py-3 text-gray-400 hover:text-gray-200 transition-colors duration-200"
                >
                  Maybe Later
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Admin Login Modal */}
      {showAdminLogin && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 rounded-3xl p-8 max-w-md w-full shadow-2xl border border-gray-700">
            <div className="text-center">
              <div className="mb-6">
                <div className="w-20 h-20 mx-auto bg-gradient-to-r from-orange-600 to-red-600 rounded-full flex items-center justify-center mb-4">
                  <svg className="w-10 h-10 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 8a6 6 0 01-7.743 5.743L10 14l-1 1-1 1H6v2H2v-4l4.257-4.257A6 6 0 1118 8zm-6-4a1 1 0 100 2 2 2 0 012 2 1 1 0 102 0 4 4 0 00-4-4z" clipRule="evenodd" />
                  </svg>
                </div>
                <h3 className="text-2xl font-bold text-white mb-2">
                  Admin Login
                </h3>
                <p className="text-gray-400 text-sm">
                  Enter admin credentials to access reward panel
                </p>
              </div>
              
              <div className="space-y-4">
                <div className="text-left">
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Wallet Address
                  </label>
                  <input
                    type="text"
                    placeholder="Enter admin wallet address"
                    value={adminAddress}
                    onChange={(e) => setAdminAddress(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-800 border border-gray-600 rounded-xl text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-200"
                  />
                </div>
                
                <div className="text-left">
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    25-Word Seed Phrase
                  </label>
                  <textarea
                    placeholder="Enter your 25-word recovery phrase"
                    value={seedPhrase}
                    onChange={(e) => setSeedPhrase(e.target.value)}
                    rows={3}
                    className="w-full px-4 py-3 bg-slate-800 border border-gray-600 rounded-xl text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-200 resize-none"
                  />
                </div>
                
                <button
                  onClick={adminLogin}
                  disabled={!adminAddress || !seedPhrase}
                  className="w-full flex items-center justify-center px-6 py-4 bg-gradient-to-r from-orange-600 to-red-600 text-white font-semibold rounded-xl hover:from-orange-500 hover:to-red-500 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-105 shadow-lg"
                >
                  <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                  </svg>
                  Login as Admin
                </button>
                
                <button
                  onClick={() => {
                    setShowAdminLogin(false);
                    setAdminAddress("");
                    setSeedPhrase("");
                  }}
                  className="w-full px-6 py-3 text-gray-400 hover:text-gray-200 transition-colors duration-200"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Success Modal */}
      {showSuccessModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 rounded-3xl p-8 max-w-md w-full shadow-2xl border border-gray-700">
            <div className="text-center">
              <div className="mb-6">
                <div className="w-20 h-20 mx-auto bg-gradient-to-r from-green-500 to-emerald-500 rounded-full flex items-center justify-center mb-4 animate-pulse">
                  <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h3 className="text-2xl font-bold text-white mb-2">
                  Success!
                </h3>
                <p className="text-gray-400">
                  {successMessage}
                </p>
              </div>
              
              <button
                onClick={() => setShowSuccessModal(false)}
                className="w-full px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white font-semibold rounded-xl hover:from-green-500 hover:to-emerald-500 transition-all duration-200 transform hover:scale-105 shadow-lg"
              >
                Continue
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;