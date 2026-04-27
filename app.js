let contract;
let signer;
let userAddress;
console.log("APP JS LOADED ✅");
const adminAddress = "0xcc2402F496E4BE80C99a041f976f1588fCCF30Ed";
const contractAddress = "0x87135AF340B9440e730a52f23241D12606317889";
const abi =[
	{
		"inputs": [],
		"stateMutability": "nonpayable",
		"type": "constructor"
	},
	{
		"inputs": [
			{
				"internalType": "uint256",
				"name": "_candidateId",
				"type": "uint256"
			}
		],
		"name": "vote",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "uint256",
				"name": "",
				"type": "uint256"
			}
		],
		"name": "candidates",
		"outputs": [
			{
				"internalType": "uint256",
				"name": "id",
				"type": "uint256"
			},
			{
				"internalType": "string",
				"name": "name",
				"type": "string"
			},
			{
				"internalType": "uint256",
				"name": "voteCount",
				"type": "uint256"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [],
		"name": "candidatesCount",
		"outputs": [
			{
				"internalType": "uint256",
				"name": "",
				"type": "uint256"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "address",
				"name": "",
				"type": "address"
			}
		],
		"name": "hasVoted",
		"outputs": [
			{
				"internalType": "bool",
				"name": "",
				"type": "bool"
			}
		],
		"stateMutability": "view",
		"type": "function"
	}
]
c// ✅ FIXED: const keyword

async function connectWallet() {
    try {
        if (!window.ethereum) {
            alert("Install MetaMask");
            return;
        }

        // ✅ FORCE SWITCH TO SEPOLIA
        try {
            await window.ethereum.request({
                method: "wallet_switchEthereumChain",
                params: [{ chainId: "0xaa36a7" }]
            });
        } catch (switchError) {
            if (switchError.code === 4902) {
                await window.ethereum.request({
                    method: "wallet_addEthereumChain",
                    params: [{
                        chainId: "0xaa36a7",
                        chainName: "Sepolia Test Network",
                        rpcUrls: ["https://rpc.sepolia.org"],
                        nativeCurrency: {
                            name: "SepoliaETH",
                            symbol: "ETH",
                            decimals: 18
                        },
                        blockExplorerUrls: ["https://sepolia.etherscan.io"]
                    }]
                });
            } else {
                throw switchError;
            }
        }

        const accounts = await window.ethereum.request({
            method: "eth_requestAccounts"
        });

        const provider = new ethers.providers.Web3Provider(window.ethereum);
        signer = provider.getSigner();

        contract = new ethers.Contract(contractAddress, abi, signer);

        document.getElementById("wallet").innerText =
            "Connected: " + accounts[0];

        document.getElementById("status").innerText = "Connected ✅";

        // ✅ ROLE CHECK
        if (accounts[0].toLowerCase() === adminAddress.toLowerCase()) {
            showAdminUI();
        } else {
            showVoterUI();
        }

        loadVotes();
        checkIfVoted(accounts[0]);

    } catch (err) {
        console.error(err);
        alert("Connection failed");
    }
}

// ✅ VOTE FUNCTION
async function vote(id) {
    try {
        const tx = await contract.vote(id);
        await tx.wait();

        document.getElementById("status").innerText = "Vote successful ✅";

        loadVotes();
        disableVoting();

    } catch (err) {
        document.getElementById("status").innerText =
            err.reason || err.message;
    }
}

// ✅ LOAD VOTES
async function loadVotes() {
    try {
        const alice = await contract.candidates(1);
        const bob = await contract.candidates(2);

        let aVotes = parseInt(alice.voteCount);
        let bVotes = parseInt(bob.voteCount);

        document.getElementById("aliceVotes").innerText = "Votes: " + aVotes;
        document.getElementById("bobVotes").innerText = "Votes: " + bVotes;

        updateGraph(aVotes, bVotes);
        showWinner(aVotes, bVotes);

    } catch (err) {
        console.error(err);
    }
}

// ✅ GRAPH
function updateGraph(a, b) {
    let total = a + b || 1;

    document.getElementById("aliceBar").style.width =
        (a / total * 100) + "%";

    document.getElementById("bobBar").style.width =
        (b / total * 100) + "%";
}

// ✅ WINNER
function showWinner(a, b) {
    if (a > b) {
        document.getElementById("winner").innerText = "🏆 Alice is leading";
    } else if (b > a) {
        document.getElementById("winner").innerText = "🏆 Bob is leading";
    } else {
        document.getElementById("winner").innerText = "It's a tie!";
    }
}

// ✅ CHECK VOTED
async function checkIfVoted(address) {
    try {
        const voted = await contract.hasVoted(address);
        if (voted) {
            disableVoting();
            document.getElementById("status").innerText =
                "You already voted ❌";
        }
    } catch (err) {
        console.error(err);
    }
}

// ✅ DISABLE BUTTONS
function disableVoting() {
    document.getElementById("voteAlice").disabled = true;
    document.getElementById("voteBob").disabled = true;
}

// ✅ ADMIN UI
function showAdminUI() {
    document.getElementById("adminUI").style.display = "block";
    document.getElementById("voterUI").style.display = "none";
}

// ✅ VOTER UI
function showVoterUI() {
    document.getElementById("adminUI").style.display = "none";
    document.getElementById("voterUI").style.display = "block";
}

// ✅ ADMIN FUNCTIONS
async function getResults() {
    const alice = await contract.candidates(1);
    const bob = await contract.candidates(2);

    document.getElementById("adminResult").innerText =
        "Alice: " + alice.voteCount + " | Bob: " + bob.voteCount;
}

async function resetVotes() {
    const tx = await contract.resetVotes();
    await tx.wait();
    alert("Votes reset!");
}

// ✅ EXPORT
window.connectWallet = connectWallet;
window.vote = vote;