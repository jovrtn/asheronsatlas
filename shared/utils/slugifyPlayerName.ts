import slugify from "slugify";

const slugifyOpts = {
  remove: /[*+~.()'"!:@]/g,
};

export const slugifyPlayerName = (name: string) => slugify(name, slugifyOpts);
