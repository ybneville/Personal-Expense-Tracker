type SummaryCardProps = {
    title: string;
    amount: string;
    icon: string;
};

function SummaryCard({title, amount, icon}: SummaryCardProps)
{
    return (
        <div className="summary-card">
            <div className="summary-card-top">
                <h3>{title}</h3>
                <span>{icon}</span>
            </div>

        <h2>{amount}</h2>
        </div>
    );
}

export default SummaryCard;