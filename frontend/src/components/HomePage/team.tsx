"use client";


const members = [
    {
        name: 'Mohamed Ali Zormati',
        role: 'IEEE Tunisia Section - Technical Activities Committee Chair',
        avatar: 'https://i.ibb.co/fzp9JgQC/474799169-3527333384077057-2170824157405453017-n.jpg',
        link: 'https://www.linkedin.com/in/mohamedalizormati/',
    },
    {
        name: 'Mohamed Habib Bibani',
        role: 'New Initiatives Coordinator',
        avatar: 'https://i.ibb.co/SzfYrmb/470201222-1599938170658720-1238097171885278515-n.jpg',
        link: 'https://www.linkedin.com/in/mohamed-habib-allah-bibani-08b966230/',
    },
    {
        name: 'Louay Rjili',
        role: 'Project Manager',
        avatar: 'https://i.ibb.co/XxSmdS4B/524444636-757400203507646-3908244143538827549-n.jpg',
        link: 'https://www.linkedin.com/in/louay-rjili-26401a33a/',
    },
    {
        name: 'Mahmoud Belghaieb',
        role: 'FullStack Developer',
        avatar: 'https://i.ibb.co/JWrjNp5H/487072802-3945935385681227-4933553354105773829-n.jpg',
        link: 'https://www.linkedin.com/in/mahmoud-belghaieb-45bb64306/',
    },
    {
        name: 'Fourat Idani',
        role: 'FullStack Developer',
        avatar: 'https://i.ibb.co/5gkqFYfq/464505249-3974796196112409-7450534350721713987-n.jpg',
        link: 'https://www.linkedin.com/in/fourat-idani/',
    },
    {
        name: 'Ahmed Trabelsi',
        role: 'FullStack Developer',
        avatar: 'https://i.ibb.co/SDWL7N2Y/387220850-1826415997756618-8293133935169843284-n.jpg',
        link: 'https://www.linkedin.com/in/ahmed-trabelsi-tn/',
    },
        {
        name: 'Adem Sfar',
        role: 'FullStack Developer',
        avatar: 'https://i.ibb.co/77K3Z6G/471442863-1349317536507601-7635784747601253021-n.jpg',
        link: 'https://www.linkedin.com/in/sfar-adam-441477267/',
    },
            {
        name: 'Houda Chaanbi',
        role: 'DevOps Developer',
        avatar: 'https://i.ibb.co/4g2Fn0zs/1749605169261.jpg',
        link: 'https://www.linkedin.com/in/houda-chaanbi-29a8a4283/',
    },
             {
        name: 'Yasmine Temimi',
        role: 'DevOps Developer',
        avatar: 'https://i.ibb.co/Vp22KS05/1748693274448.jpg',
        link: 'https://www.linkedin.com/in/yasmine-temimi-a436b5244/',
    },
]

export default function TeamSection() {
    return (
    <section className="bg-transparent py-16 md:py-32">
            <div className="mx-auto max-w-5xl border-t px-6">
                <span className="text-caption -ml-6 -mt-3.5 block w-max bg-transparent px-6 text-white">Team</span>
                <div className="mt-12 gap-4 sm:grid sm:grid-cols-2 md:mt-24">
                                        <div className="sm:w-2/5">
                                                <h2 className="text-3xl font-bold sm:text-4xl">Meet The Dream Team</h2>
                                        </div>
                                        <div className="mt-6 sm:mt-0">
                                                <p>
                                                    We are the passionate engineers, designers, and creators behind Event Toolbox. Our mission is to build seamless, innovative event management experiences for the IEEE community and beyond.
                                                </p>
                                        </div>
                </div>
                <div className="mt-12 md:mt-24">
                    <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
                        {members.map((member, index) => (
                            <div key={index} className="group overflow-hidden">
                                <img className="h-96 w-full rounded-md object-cover object-top grayscale transition-all duration-500 hover:grayscale-0 group-hover:h-[22.5rem] group-hover:rounded-xl" src={member.avatar} alt="team member" width="826" height="1239" />
                                <div className="px-2 pt-2 sm:pb-0 sm:pt-4">
                                    <div className="flex justify-between">
                                        <h3 className="text-title text-base font-medium transition-all duration-500 group-hover:tracking-wider">{member.name}</h3>
                                        <span className="text-xs">_0{index + 1}</span>
                                    </div>
                                    <div className="mt-1 flex items-center justify-between">
                                        <span className="text-muted-foreground inline-block translate-y-6 text-sm opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100">{member.role}</span>
                                                                                <a
                                                                                    href={member.link}
                                                                                    className="group-hover:text-primary-600 dark:group-hover:text-primary-400 inline-block translate-y-8 text-sm tracking-wide opacity-0 transition-all duration-500 hover:underline group-hover:translate-y-0 group-hover:opacity-100"
                                                                                    target="_blank"
                                                                                    rel="noopener noreferrer"
                                                                                >
                                                                                    Linkedin
                                                                                </a>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    )
}