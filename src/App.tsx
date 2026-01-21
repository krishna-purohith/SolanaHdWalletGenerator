import { useState } from "react";
import { derivePath } from "ed25519-hd-key";
import "./App.css";
import { generateMnemonic, mnemonicToEntropy, mnemonicToSeedSync } from "bip39";
import nacl from "tweetnacl";
import { Keypair, PublicKey } from "@solana/web3.js";

function App() {
  const [mnemonic, setMnemonic] = useState("");
  const [seed, setSeed] = useState<Buffer<ArrayBufferLike>>();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [publicKeys, setPublicKeys] = useState<PublicKey[]>([]);

  return (
    <>
      <button
        onClick={() => {
          const words = generateMnemonic();
          console.log("k Words: ", words);
          setMnemonic(words);
        }}
      >
        Create Seed Phrase
      </button>
      <p>{mnemonic}</p>
      <br />

      <br />
      <br />
      <button
        onClick={() => {
          const ent = mnemonicToEntropy(mnemonic);
          console.log(ent);
        }}
      >
        Mnemonic to Entropy
      </button>
      <br />
      <br />
      <button
        onClick={() => {
          // 1. Convert mnemonic to master seed (64 bytes)
          const seed = mnemonicToSeedSync(mnemonic);
          setSeed(seed);
        }}
      >
        Create Seed
      </button>

      <br />
      <button
        onClick={() => {
          // 2. Create BIP-44 derivation path for Solana
          // Changes with each click: /0/, /1/, /2/, etc.
          const path = `m/44'/501'/${currentIndex}'/0'`;

          // 3. Derive a 32-byte child seed for this specific path
          if (!seed) {
            console.log("Please create a seed first");
            return;
          }
          const derivedSeed = derivePath(path, seed.toString("hex")).key;

          // 4. Generate Ed25519 keypair from derived seed
          // secretKey is 64 bytes (seed + public key)
          const secret = nacl.sign.keyPair.fromSeed(derivedSeed).secretKey;

          // 5. Create Solana Keypair object
          const keypair = Keypair.fromSecretKey(secret);

          // 6. Increment index for next wallet
          setCurrentIndex(currentIndex + 1);

          // 7. Add public key to list
          setPublicKeys([...publicKeys, keypair.publicKey]);
        }}
      >
        Create Solana wallet
      </button>
      <p>Solana wallet addresses</p>
      {publicKeys.map((publicKey) => (
        <p key={publicKey.toBase58()}>
          {publicKey.toBase58()}
        </p> /* Solana address format */
      ))}
    </>
  );
}

export default App;
