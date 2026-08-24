import {
  siAmericanexpress,
  siApplepay,
  siMastercard,
  siPaypal,
  siVisa,
  type SimpleIcon
} from "simple-icons";

const networks: SimpleIcon[] = [
  siVisa,
  siMastercard,
  siAmericanexpress,
  siPaypal,
  siApplepay
];

export function PaymentNetworkMarks() {
  return (
    <div className="payment-methods" aria-label="Payment networks">
      <strong className="payment-title">Payment networks</strong>
      <div className="payment-rail" aria-hidden="true">
        {networks.map((network) => (
          <span className="payment-mark" key={network.slug} title={network.title}>
            <svg viewBox="0 0 24 24" focusable="false">
              <path d={network.path} fill={`#${network.hex}`} />
            </svg>
          </span>
        ))}
      </div>
    </div>
  );
}
